import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { TokenModule } from './token/token.module.js';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { UserModule } from './user/user.module.js';
import { EmailModule } from './email/email.module.js';
import { ProductsModule } from './products/products.module.js';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { TransactionsModule } from './transactions/transactions.module.js';
import { WarehouseModule } from './warehouse/warehouse.module.js';
import { PurchaseOrdersModule } from './purchase-orders/purchase-orders.module.js';
import { SuppliersModule } from './suppliers/suppliers.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    TokenModule,
    UserModule,
    EmailModule,
    ProductsModule,
    InventoryModule,
    TransactionsModule,
    WarehouseModule,
    PurchaseOrdersModule,
    SuppliersModule,
    ReportsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
