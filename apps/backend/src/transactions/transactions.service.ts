import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, StockTransactionItem, TransactionType } from '@prisma/client';
import { nanoid } from 'nanoid';
import { InventoryService } from '../inventory/inventory.service.js';
import { searchTransactionDto } from './dto/search-transaction.dto.js';
import { TransactionsItemService } from './transactions-item/transactions-item.service.js';

@Injectable()
export class TransactionsService {
  constructor(
    private prisma: PrismaService,
    private inventory: InventoryService,
    private transactionsItemService: TransactionsItemService,
  ) {}
  async create(createTransactionDto: CreateTransactionDto, userId: string) {
    const { items, ...transactionData } = createTransactionDto;

    return this.prisma.$transaction(
      async (tx) => {
        const transaction = await tx.stockTransaction.create({
          data: {
            ...transactionData,
            referenceNumber: this.generateReferenceNumber(
              transactionData.transactionType,
            ),
            performedBy: userId,
          },
        });
        const transactionItems = await Promise.all(
          items.map((item) =>
            tx.stockTransactionItem.create({
              data: {
                stockTransactionId: transaction.id,
                productId: item.productId,
                quantity: item.quantity,
              },
            }),
          ),
        );
        switch (transactionData.transactionType) {
          case 'RECEIPT':
            await this.handleReceipt(
              transactionData.destinationWarehouseId ?? '',
              transactionItems,
              tx,
              userId,
            );
            break;
          case 'ISSUE':
            await this.handleIssues(
              transactionData.sourceWarehouseId ?? '',
              transactionItems,
              tx,
              userId,
            );
            break;
          case 'TRANSFER':
            await this.handleTransfer(
              transactionData.sourceWarehouseId ?? '',
              transactionData.destinationWarehouseId ?? '',
              transactionItems,
              tx,
              userId,
            );
            break;
          case 'ADJUSTMENT':
            await this.handleAdjustment(
              transactionData.destinationWarehouseId ?? '',
              transactionItems,
              tx,
              userId,
            );
            break;
          default:
            break;
        }
        return transaction;
      },
      { timeout: 15000 },
    );
  }

  async findAll(searchDto: searchTransactionDto) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = searchDto;
    const skip = (page - 1) * limit;

    const where: Prisma.StockTransactionWhereInput = {};

    if (searchDto.transactionType) {
      where.transactionType = searchDto.transactionType;
    }
    if (searchDto.warehouseId) {
      where.OR = [
        { sourceWarehouseId: searchDto.warehouseId },
        { destinationWarehouseId: searchDto.warehouseId },
      ];
    }
    if (searchDto.referenceNumber) {
      where.referenceNumber = { contains: searchDto.referenceNumber };
    }
    if (searchDto.performedBy) {
      where.performedBy = { contains: searchDto.performedBy };
    }
    if (searchDto.startDate && searchDto.endDate) {
      where.createdAt = {
        gte: new Date(searchDto.startDate),
        lte: new Date(searchDto.endDate),
      };
    }

    return await this.prisma.stockTransaction.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      select: {
        id: true,
        transactionType: true,
        referenceNumber: true,
        createdAt: true,
        performedBy: true,
        sourceWarehouseId: true,
        sourceWarehouse: {
          select: {
            id: true,
            name: true,
          },
        },
        destinationWarehouse: {
          select: {
            id: true,
            name: true,
          },
        },
        stockTransactionItems: {
          select: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
            quantity: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const transaction = await this.prisma.stockTransaction.findUnique({
      where: { id },
      include: {
        stockTransactionItems: {
          include: {
            product: true,
          },
        },
        sourceWarehouse: true,
        destinationWarehouse: true,
      },
    });
    if (!transaction) {
      throw new BadRequestException('Transaction not found');
    }
    return transaction;
  }

  async update(id: string, updateTransactionDto: UpdateTransactionDto) {
    const transaction = await this.prisma.stockTransaction.findUnique({
      where: { id },
    });
    if (!transaction) {
      throw new BadRequestException('Transaction not found');
    }
    return await this.prisma.stockTransaction.update({
      where: { id },
      data: updateTransactionDto,
    });
  }

  remove(id: number) {
    return `This action removes a #${id} transaction`;
  }

  private async handleIssues(
    sourceWarehouseId: string,
    items: StockTransactionItem[],
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    await Promise.all(
      items.map(async (item) => {
        return await this.inventory.decreaseStock(
          sourceWarehouseId,
          item.productId,
          item.quantity,
          tx,
          userId,
        );
      }),
    );
  }

  private async handleReceipt(
    destinationWarehouseId: string,
    items: StockTransactionItem[],
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    for (const item of items) {
      await this.inventory.increaseStock(
        destinationWarehouseId,
        item.productId,
        item.quantity,
        tx,
        userId,
      );
    }
  }

  private async handleTransfer(
    sourceWarehouseId: string,
    destinationWarehouseId: string,
    items: StockTransactionItem[],
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    if (sourceWarehouseId === destinationWarehouseId) {
      throw new BadRequestException(
        'Source and destination warehouses cannot be the same',
      );
    }
    for (const item of items) {
      await this.inventory.transferStock(
        sourceWarehouseId,
        destinationWarehouseId,
        item.productId,
        item.quantity,
        tx,
        userId,
      );
    }
  }

  private async handleAdjustment(
    warehouseId: string,
    items: StockTransactionItem[],
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    await Promise.all(
      items.map(async (item) => {
        await this.inventory.adjustStock(
          warehouseId,
          item.productId,
          item.quantity,
          tx,
          userId,
        );
      }),
    );
  }

  private generateReferenceNumber(transactionType: TransactionType) {
    const prefixes: Record<TransactionType, string> = {
      [TransactionType.RECEIPT]: 'REC',
      [TransactionType.ISSUE]: 'ISS',
      [TransactionType.ADJUSTMENT]: 'ADJ',
      [TransactionType.TRANSFER]: 'TIN',
    };
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');

    return `${prefixes[transactionType]}-${date}-${nanoid(4)}`;
  }
}
