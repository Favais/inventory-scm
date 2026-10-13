import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { UpdateInventoryDto } from './dto/update-inventory.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from '../products/products.service.js';
import { SearchInventoryDto } from './dto/search-inventory.dto.js';
import { Prisma } from '@prisma/client';

@Injectable()
export class InventoryService {
  constructor(
    private prisma: PrismaService,
    private product: ProductsService,
  ) {}

  async create(createInventoryDto: CreateInventoryDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: createInventoryDto.productId },
    });
    const existingInventory = await this.prisma.inventory.findFirst({
      where: {
        productId: createInventoryDto.productId,
        warehouseId: createInventoryDto.warehouseId,
      },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (existingInventory) {
      throw new NotFoundException(
        'Inventory already exists for this product in this warehouse',
      );
    }

    const inventory = await this.prisma.inventory.create({
      data: {
        ...createInventoryDto,
        status: this.calculateStockStatus(
          createInventoryDto.quantityOnHand,
          product.reorderPoint ?? 5,
        ),
      },
      include: {
        product: true,
        warehouse: true,
      },
    });
    return inventory;
  }

  async findAll(searchDto: SearchInventoryDto) {
    const page = parseInt(searchDto.page ?? '1') || 1;
    const limit = parseInt(searchDto.limit ?? '10') || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.InventoryWhereInput = {};

    if (searchDto.search) {
      where.OR = [
        {
          product: {
            name: { contains: searchDto.search, mode: 'insensitive' },
          },
        },
        {
          product: {
            sku: { contains: searchDto.search, mode: 'insensitive' },
          },
        },
        {
          product: {
            barcode: { contains: searchDto.search, mode: 'insensitive' },
          },
        },
      ];
    }

    if (searchDto.productId) {
      where.productId = searchDto.productId;
    }
    if (searchDto.warehouseId) {
      where.warehouseId = searchDto.warehouseId;
    }
    if (searchDto.status) {
      where.status = searchDto.status;
    }

    const outOfStocksCount = await this.prisma.inventory.count({
      where: {
        status: 'OUT_OF_STOCK',
      },
    });

    const [inventory, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        skip,
        take: limit,
        include: {
          product: true,
          warehouse: true,
        },
      }),
      this.prisma.inventory.count({ where }),
    ]);
    return { inventory, total, outOfStocksCount, page, limit };
  }

  async findOne(id: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: {
        product: true,
        warehouse: true,
        updatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return inventory;
  }

  async update(
    id: string,
    updateInventoryDto: UpdateInventoryDto,
    userId: string,
  ) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: {
        product: true,
      },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }

    const quantityOnHand =
      updateInventoryDto.quantityOnHand ?? inventory.quantityOnHand;
    const reorderThreshold = inventory.product.reorderPoint ?? 5;

    const status = this.calculateStockStatus(quantityOnHand, reorderThreshold);

    const updatedInventory = await this.prisma.inventory.update({
      where: { id },
      data: { ...updateInventoryDto, status, updatedById: userId },
    });
    return updatedInventory;
  }

  async remove(id: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }

    if (inventory.quantityOnHand > 0) {
      throw new NotFoundException(
        'Cannot delete inventory with quantity on hand greater than zero',
      );
    }

    return await this.prisma.inventory.delete({
      where: { id },
    });
  }

  async getInventoryStats() {
    const total = await this.prisma.inventory.count();
    const outOfStocksCount = await this.prisma.inventory.count({
      where: {
        status: 'OUT_OF_STOCK',
      },
    });
    const topCategories = await this.getTopCategoriesByStock();

    const valueResult = await this.prisma.inventory.findMany({
      where: {
        product: {
          unitPrice: {
            gt: 0,
          },
        },
      },
      include: {
        product: true,
      },
    });

    const inventoryValue = valueResult.reduce((sum, item) => {
      return sum + item.quantityOnHand * Number(item.product.unitPrice);
    }, 0);

    return { total, outOfStocksCount, topCategories, inventoryValue };
  }

  async increaseStock(
    wareHouseId: string,
    productId: string,
    quantity: number,
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    if (quantity <= 0) {
      throw new BadRequestException(
        'Inventory quantity must be greater than zero',
      );
    }

    const inventory = await this.findByProductAndWarehouse(
      productId,
      wareHouseId,
      tx,
    );

    if (!inventory) {
      return await tx.inventory.create({
        data: {
          productId,
          warehouseId: wareHouseId,
          quantityOnHand: quantity,
          status: this.calculateStockStatus(quantity, 5),
          updatedById: userId,
        },
      });
    }
    return tx.inventory.update({
      where: { id: inventory.id },
      data: {
        quantityOnHand: { increment: quantity },
        updatedById: userId,
      },
    });
  }

  async decreaseStock(
    wareHouseId: string,
    productId: string,
    quantity: number,
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    if (quantity <= 0) {
      throw new BadRequestException('Quantity must be greater than zero');
    }

    const inventory = await this.findByProductAndWarehouse(
      productId,
      wareHouseId,
      tx,
    );

    if (!inventory) {
      throw new NotFoundException('Source inventory not found');
    }

    if (inventory.quantityOnHand <= 0) {
      throw new BadRequestException('No inventory');
    }

    if (inventory.quantityOnHand - quantity < 0) {
      throw new BadRequestException(
        'insufficient stock to decrease by the specified quantity',
      );
    }

    return tx.inventory.update({
      where: { id: inventory.id },
      data: { quantityOnHand: { decrement: quantity }, updatedById: userId },
    });
  }

  async transferStock(
    sourceWarehouseId: string,
    destinationWarehouseId: string,
    productId: string,
    quantity: number,
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    const sourceInventory = await this.findByProductAndWarehouse(
      productId,
      sourceWarehouseId,
      tx,
    );
    if (!sourceInventory) {
      throw new NotFoundException(
        `Source inventory not found for product ${productId}`,
      );
    }

    if (sourceInventory.quantityOnHand < quantity) {
      throw new BadRequestException(
        `Insufficient stock in source warehouse for product ${productId}`,
      );
    }

    const destinationInventory = await this.findByProductAndWarehouse(
      productId,
      destinationWarehouseId,
      tx,
    );

    await tx.inventory.update({
      where: { id: sourceInventory.id },
      data: {
        quantityOnHand: { decrement: quantity },
        updatedById: userId,
      },
    });

    if (destinationInventory) {
      await tx.inventory.update({
        where: { id: destinationInventory.id },
        data: {
          quantityOnHand: { increment: quantity },
          updatedById: userId,
        },
      });
    } else {
      await tx.inventory.create({
        data: {
          productId,
          warehouseId: destinationWarehouseId,
          quantityOnHand: quantity,
          status: this.calculateStockStatus(quantity, 5),
          updatedById: userId,
        },
      });
    }
  }

  async adjustStock(
    warehouseId: string,
    productId: string,
    quantity: number,
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    const inventory = await this.findByProductAndWarehouse(
      productId,
      warehouseId,
      this.prisma,
    );

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return tx.inventory.update({
      where: { id: inventory.id },
      data: { quantityOnHand: quantity, updatedById: userId },
    });
  }

  private calculateStockStatus(
    quantityOnHand: number,
    reorderThreshold: number,
  ): 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' {
    if (quantityOnHand <= 0) {
      return 'OUT_OF_STOCK';
    }

    if (quantityOnHand <= reorderThreshold) {
      return 'LOW_STOCK';
    }

    return 'IN_STOCK';
  }

  async validateProduct(productId: string) {
    const product = await this.product.findOne(productId);

    if (!product) {
      throw new NotFoundException('Product not found');
    }
  }

  async validateWarehouse(warehouseId: string, tx: Prisma.TransactionClient) {
    const warehouse = await tx.warehouse.findUnique({
      where: { id: warehouseId },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }
  }

  async validateInventory(id: string, tx: Prisma.TransactionClient) {
    const inventory = await tx.inventory.findUnique({
      where: { id },
      include: {
        product: true,
      },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return inventory;
  }

  async findByProductAndWarehouse(
    productId: string,
    warehouseId: string,
    tx: Prisma.TransactionClient,
  ) {
    return await tx.inventory.findUnique({
      where: {
        productId_warehouseId: {
          productId,
          warehouseId,
        },
      },
      include: {
        product: true,
      },
    });
  }

  async getTopCategoriesByStock() {
    const result = await this.prisma.inventory.groupBy({
      by: ['categoryId'],
      _sum: {
        quantityOnHand: true,
      },
      orderBy: {
        _sum: {
          quantityOnHand: 'desc',
        },
      },
      take: 5,
    });
    if (!result || result.length === 0) {
      return [];
    }

    const categoryIds = result
      .map((item) => item.categoryId)
      .filter((id): id is string => id !== null && id !== undefined);

    const categories = await this.prisma.category.findMany({
      where: {
        id: { in: categoryIds },
      },
    });
    console.log(categories);

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));
    console.log(categoryMap);

    return result.map((item) => ({
      categoryId: item.categoryId,
      categoryName: item.categoryId
        ? categoryMap.get(item.categoryId)
        : 'Unknown',
      totalStock: item._sum.quantityOnHand,
    }));
  }
}
