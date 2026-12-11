import { BadRequestException, Injectable } from '@nestjs/common';
import { InventoryStatus, Prisma, TransactionType } from '@prisma/client';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReportQueryDto } from './dto/report-query.dto.js';

type ExportData = {
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
};

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private dateRange(query: ReportQueryDto) {
    if (query.startDate && query.endDate) {
      const start = new Date(query.startDate);
      const end = new Date(query.endDate);
      if (start > end) {
        throw new BadRequestException('startDate cannot be after endDate');
      }
      end.setHours(23, 59, 59, 999);
      return { gte: start, lte: end };
    }
    if (query.startDate || query.endDate) {
      throw new BadRequestException('startDate and endDate must be provided together');
    }
    return undefined;
  }

  private inventoryWhere(query: ReportQueryDto): Prisma.InventoryWhereInput {
    return {
      ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
      ...(query.categoryId
        ? { product: { categoryId: query.categoryId } }
        : {}),
    };
  }

  private movementWhere(query: ReportQueryDto): Prisma.StockTransactionWhereInput {
    const createdAt = this.dateRange(query);
    return {
      ...(createdAt ? { createdAt } : {}),
      ...(query.warehouseId
        ? {
            OR: [
              { sourceWarehouseId: query.warehouseId },
              { destinationWarehouseId: query.warehouseId },
            ],
          }
        : {}),
      ...(query.categoryId
        ? { stockTransactionItems: { some: { product: { categoryId: query.categoryId } } } }
        : {}),
    };
  }

  async inventoryValuation(query: ReportQueryDto) {
    const where = this.inventoryWhere(query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [inventory, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { quantityOnHand: query.sortOrder ?? 'desc' },
        include: {
          product: { include: { category: true } },
          warehouse: true,
        },
      }),
      this.prisma.inventory.count({ where }),
    ]);

    const rows = inventory.map((item) => ({
      id: item.id,
      productId: item.productId,
      sku: item.product.sku,
      productName: item.product.name,
      category: item.product.category.name,
      warehouseId: item.warehouseId,
      warehouse: item.warehouse.name,
      quantityOnHand: item.quantityOnHand,
      unitPrice: Number(item.product.unitPrice),
      value: item.quantityOnHand * Number(item.product.unitPrice),
      status: item.status,
    }));

    const aggregate = await this.prisma.inventory.findMany({
      where,
      select: {
        quantityOnHand: true,
        product: { select: { unitPrice: true } },
      },
    });

    const totalValue = aggregate.reduce(
      (sum, item) => sum + item.quantityOnHand * Number(item.product.unitPrice),
      0,
    );
    const lowStockCount = aggregate.filter(
      (item) => item.quantityOnHand > 0 && item.quantityOnHand <= 5,
    ).length;
    const outOfStockCount = aggregate.filter(
      (item) => item.quantityOnHand <= 0,
    ).length;

    return {
      kpis: {
        totalValue,
        inventoryItems: aggregate.length,
        lowStockCount,
        outOfStockCount,
        totalValueChangePercent: null,
      },
      breakdown: [],
      data: rows,
      total,
      page,
      limit,
    };
  }

  async stockMovement(query: ReportQueryDto) {
    const where = this.movementWhere(query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [transactions, total] = await Promise.all([
      this.prisma.stockTransaction.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: query.sortOrder ?? 'desc' },
        include: {
          sourceWarehouse: { select: { id: true, name: true } },
          destinationWarehouse: { select: { id: true, name: true } },
          stockTransactionItems: {
            include: { product: { select: { id: true, name: true, sku: true } } },
          },
        },
      }),
      this.prisma.stockTransaction.count({ where }),
    ]);

    const allTransactions = await this.prisma.stockTransaction.findMany({
      where,
      include: { stockTransactionItems: true },
      orderBy: { createdAt: 'asc' },
    });

    const trendMap = new Map<string, Record<string, number>>();
    const totals: Record<TransactionType, number> = {
      RECEIPT: 0,
      ISSUE: 0,
      ADJUSTMENT: 0,
      TRANSFER: 0,
    };

    for (const transaction of allTransactions) {
      const date = transaction.createdAt.toISOString().slice(0, 10);
      const quantity = transaction.stockTransactionItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      totals[transaction.transactionType] += quantity;
      const point = trendMap.get(date) ?? {
        RECEIPT: 0,
        ISSUE: 0,
        ADJUSTMENT: 0,
        TRANSFER: 0,
      };
      point[transaction.transactionType] += quantity;
      trendMap.set(date, point);
    }

    const trend = [...trendMap.entries()].map(([date, values]) => ({
      date,
      ...values,
    }));

    return {
      kpis: {
        totalTransactions: allTransactions.length,
        unitsReceived: totals.RECEIPT,
        unitsIssued: totals.ISSUE,
        adjustmentUnits: totals.ADJUSTMENT,
        transferUnits: totals.TRANSFER,
        movementChangePercent: null,
      },
      trend,
      data: transactions.map((transaction) => ({
        id: transaction.id,
        transactionType: transaction.transactionType,
        referenceNumber: transaction.referenceNumber,
        createdAt: transaction.createdAt,
        sourceWarehouse: transaction.sourceWarehouse?.name ?? null,
        destinationWarehouse: transaction.destinationWarehouse?.name ?? null,
        quantity: transaction.stockTransactionItems.reduce(
          (sum, item) => sum + item.quantity,
          0,
        ),
        items: transaction.stockTransactionItems.map((item) => ({
          productId: item.product.id,
          sku: item.product.sku,
          productName: item.product.name,
          quantity: item.quantity,
        })),
      })),
      total,
      page,
      limit,
    };
  }

  async lowStock(query: ReportQueryDto) {
    const where = this.inventoryWhere(query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [inventory, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where: {
          ...where,
          OR: [
            { status: InventoryStatus.LOW_STOCK },
            { status: InventoryStatus.OUT_OF_STOCK },
          ],
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { quantityOnHand: query.sortOrder ?? 'asc' },
        include: {
          product: { include: { category: true } },
          warehouse: true,
        },
      }),
      this.prisma.inventory.count({
        where: {
          ...where,
          OR: [
            { status: InventoryStatus.LOW_STOCK },
            { status: InventoryStatus.OUT_OF_STOCK },
          ],
        },
      }),
    ]);

    const allInventory = await this.prisma.inventory.findMany({
      where,
      select: {
        quantityOnHand: true,
        status: true,
        product: { select: { reorderPoint: true } },
      },
    });

    const lowStockCount = allInventory.filter(
      (item) => item.status === InventoryStatus.LOW_STOCK,
    ).length;
    const outOfStockCount = allInventory.filter(
      (item) => item.status === InventoryStatus.OUT_OF_STOCK,
    ).length;

    return {
      kpis: {
        lowStockCount,
        outOfStockCount,
        affectedItemCount: lowStockCount + outOfStockCount,
        stockoutRate: allInventory.length
          ? (outOfStockCount / allInventory.length) * 100
          : 0,
      },
      breakdown: [
        { name: 'Low stock', value: lowStockCount },
        { name: 'Out of stock', value: outOfStockCount },
      ],
      data: inventory.map((item) => ({
        id: item.id,
        productId: item.productId,
        sku: item.product.sku,
        productName: item.product.name,
        category: item.product.category.name,
        warehouseId: item.warehouseId,
        warehouse: item.warehouse.name,
        quantityOnHand: item.quantityOnHand,
        reorderPoint: item.product.reorderPoint,
        reorderQuantity: item.product.reorderQuantity,
        status: item.status,
      })),
      total,
      page,
      limit,
    };
  }

  async getExportData(
    type: 'inventory-valuation' | 'stock-movement' | 'low-stock',
    query: ReportQueryDto,
  ): Promise<ExportData> {
    const exportQuery = { ...query, page: 1, limit: 1000 };

    if (type === 'inventory-valuation') {
      const report = await this.inventoryValuation(exportQuery);
      return {
        title: 'Inventory Valuation Report',
        headers: ['SKU', 'Product', 'Category', 'Warehouse', 'Quantity', 'Unit price', 'Value', 'Status'],
        rows: report.data.map((row) => [row.sku, row.productName, row.category, row.warehouse, row.quantityOnHand, row.unitPrice, row.value, row.status]),
      };
    }

    if (type === 'stock-movement') {
      const report = await this.stockMovement(exportQuery);
      return {
        title: 'Stock Movement Report',
        headers: ['Date', 'Type', 'Reference', 'Source warehouse', 'Destination warehouse', 'Quantity'],
        rows: report.data.map((row) => [new Date(row.createdAt).toISOString(), row.transactionType, row.referenceNumber ?? '', row.sourceWarehouse ?? '', row.destinationWarehouse ?? '', row.quantity]),
      };
    }

    const report = await this.lowStock(exportQuery);
    return {
      title: 'Low Stock & Stockout Report',
      headers: ['SKU', 'Product', 'Category', 'Warehouse', 'Quantity', 'Reorder point', 'Reorder quantity', 'Status'],
      rows: report.data.map((row) => [row.sku, row.productName, row.category, row.warehouse, row.quantityOnHand, row.reorderPoint, row.reorderQuantity, row.status]),
    };
  }

  buildCsv(report: ExportData) {
    const escape = (value: string | number) => {
      const text = String(value);
      return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
    };

    return [report.headers, ...report.rows]
      .map((row) => row.map(escape).join(','))
      .join('\n');
  }

  buildPdf(type: string, report: ExportData) {
    const document = new PDFDocument({ margin: 50 });
    document.fontSize(18).text(report.title);
    document.moveDown();
    document.fontSize(10);

    document.text(report.headers.join(' | '));
    document.moveDown(0.5);
    for (const row of report.rows.slice(0, 500)) {
      document.text(row.map((value) => String(value)).join(' | '));
    }

    return document;
  }
}
