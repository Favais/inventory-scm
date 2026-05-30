import { Injectable, NotFoundException } from '@nestjs/common';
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
    const product = await this.product.findOne(createInventoryDto.productId);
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
      },
      include: {
        product: true,
        warehouse: true,
      },
    });
    return inventory;
  }

  findAll(searchDto: SearchInventoryDto) {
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
    if (searchDto.lowStock) {
      where.status = 'LOW_STOCK';
    }

    return this.prisma.inventory.findMany({
      where,
      skip,
      take: limit,
      include: {
        product: true,
        warehouse: true,
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} inventory`;
  }

  update(id: number, updateInventoryDto: UpdateInventoryDto) {
    return `This action updates a #${id} inventory`;
  }

  remove(id: number) {
    return `This action removes a #${id} inventory`;
  }
}
