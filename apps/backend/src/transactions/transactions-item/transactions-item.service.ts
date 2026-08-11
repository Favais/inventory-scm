import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ProductsService } from '../../products/products.service.js';
import { CreateStockTransactionItemDto } from '../dto/create-transaction-item.dto.js';

@Injectable()
export class TransactionsItemService {
  constructor(
    private prisma: PrismaService,
    private product: ProductsService,
  ) {}

  async create(createTransactionItem: CreateStockTransactionItemDto) {}
}
