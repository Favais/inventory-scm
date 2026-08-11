import { Module } from '@nestjs/common';
import { TransactionsService } from './transactions.service.js';
import { TransactionsController } from './transactions.controller.js';
import { TransactionsItemService } from './transactions-item/transactions-item.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProductsModule } from '../products/products.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';

@Module({
  imports: [PrismaModule, ProductsModule, InventoryModule],
  controllers: [TransactionsController],
  providers: [TransactionsService, TransactionsItemService],
})
export class TransactionsModule {}
