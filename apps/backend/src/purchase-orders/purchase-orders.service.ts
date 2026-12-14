import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InventoryStatus,
  NotificationType,
  Prisma,
  PurchaseOrderStatus,
  TransactionType,
} from '@prisma/client';
import { nanoid } from 'nanoid';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { CreatePurchaseOrderItemDto } from './dto/create-purchase-order-item.dto.js';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto.js';
import { SearchPurchaseOrdersDto } from './dto/search-purchase-orders.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { UpdatePurchaseOrderItemDto } from './dto/update-purchase-order-item.dto.js';
import { NotificationsService } from '../notifications/notifications.service.js';

/**
 * Shared relation projection used when returning purchase orders.
 * It provides supplier, warehouse, creator, approver, item, and product context.
 */
const purchaseOrderInclude = {
  supplier: true,
  warehouse: true,
  creator: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
  approver: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
  items: { include: { product: true } },
} satisfies Prisma.PurchaseOrderInclude;

/**
 * Manages purchase order lifecycle, line items, approvals, and goods receipt.
 */
@Injectable()
export class PurchaseOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  /** Return the active suppliers available when creating a purchase order. */
  async findOptions() {
    const suppliers = await this.prisma.supplier.findMany({
      where: { isActive: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    });
    return { suppliers };
  }

  /** Create a draft purchase order and validate all supplied references atomically. */
  async create(dto: CreatePurchaseOrderDto, userId: string) {
    this.validateUniqueProducts(dto.items);

    return this.prisma.$transaction(async (tx) => {
      await this.assertSupplierAndWarehouse(
        dto.supplierId,
        dto.warehouseId,
        tx,
      );
      await this.assertProducts(dto.items, tx);

      const items = dto.items.map((item) => this.toPurchaseOrderItem(item));
      const totalAmount = this.getTotal(items);

      return tx.purchaseOrder.create({
        data: {
          poNumber: this.generatePoNumber(),
          supplierId: dto.supplierId,
          warehouseId: dto.warehouseId,
          status: PurchaseOrderStatus.DRAFT,
          orderDate: new Date(),
          expectedDelivery: dto.expectedDelivery
            ? new Date(dto.expectedDelivery)
            : undefined,
          notes: dto.notes,
          createdBy: userId,
          totalAmount,
          items: { create: items },
        },
        include: purchaseOrderInclude,
      });
    });
  }

  /** List purchase orders with optional filters and pagination. */
  async findAll(query: SearchPurchaseOrdersDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const where: Prisma.PurchaseOrderWhereInput = {
      status: query.status,
      supplierId: query.supplierId,
      warehouseId: query.warehouseId,
    };
    if (query.search?.trim()) {
      where.OR = [
        {
          poNumber: {
            contains: query.search.trim(),
            mode: 'insensitive',
          },
        },
        {
          supplier: {
            name: {
              contains: query.search.trim(),
              mode: 'insensitive',
            },
          },
        },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: purchaseOrderInclude,
      }),
      this.prisma.purchaseOrder.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  /** Find one purchase order or throw an error when it does not exist. */
  async findOne(id: string) {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: purchaseOrderInclude,
    });
    if (!purchaseOrder) {
      throw new NotFoundException('Purchase order not found');
    }
    return purchaseOrder;
  }

  /** Update supplier, warehouse, delivery, or notes for a draft purchase order. */
  async update(id: string, dto: UpdatePurchaseOrderDto) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    if (dto.supplierId || dto.warehouseId) {
      await this.assertSupplierAndWarehouse(
        dto.supplierId ?? purchaseOrder.supplierId,
        dto.warehouseId ?? purchaseOrder.warehouseId,
        this.prisma,
      );
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        supplierId: dto.supplierId,
        warehouseId: dto.warehouseId,
        expectedDelivery: dto.expectedDelivery
          ? new Date(dto.expectedDelivery)
          : dto.expectedDelivery,
        notes: dto.notes,
      },
      include: purchaseOrderInclude,
    });
  }

  /** Delete a purchase order only while it remains in draft status. */
  async remove(id: string) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    await this.prisma.purchaseOrder.delete({ where: { id } });
    return { message: 'Draft purchase order deleted successfully' };
  }

  /** Add a unique line item to a draft purchase order and recalculate its total. */
  async addItem(id: string, dto: CreatePurchaseOrderItemDto) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    if (purchaseOrder.items.some((item) => item.productId === dto.productId)) {
      throw new ConflictException(
        'A product can only appear once in a purchase order',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await this.assertProducts([dto], tx);
      await tx.purchaseOrderItem.create({
        data: {
          purchaseOrderId: id,
          ...this.toPurchaseOrderItem(dto),
        },
      });
      await this.recalculateTotal(id, tx);
      return tx.purchaseOrder.findUniqueOrThrow({
        where: { id },
        include: purchaseOrderInclude,
      });
    });
  }

  /** Update a draft line item's quantity or unit price and recalculate totals. */
  async updateItem(
    id: string,
    itemId: string,
    dto: UpdatePurchaseOrderItemDto,
  ) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    const item = purchaseOrder.items.find(
      (orderItem) => orderItem.id === itemId,
    );
    if (!item) {
      throw new NotFoundException('Purchase order line item not found');
    }

    const quantity = dto.quantity ?? item.quantityOrdered;
    const unitPrice = dto.unitPrice ?? Number(item.unitPrice);
    await this.prisma.$transaction(async (tx) => {
      await tx.purchaseOrderItem.update({
        where: { id: itemId },
        data: {
          quantityOrdered: quantity,
          unitPrice,
          totalPrice: this.calculateLineTotal(quantity, unitPrice),
        },
      });
      await this.recalculateTotal(id, tx);
    });
    return this.findOne(id);
  }

  /** Remove a line item from a draft purchase order and recalculate its total. */
  async removeItem(id: string, itemId: string) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    if (!purchaseOrder.items.some((item) => item.id === itemId)) {
      throw new NotFoundException('Purchase order line item not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.purchaseOrderItem.delete({ where: { id: itemId } });
      await this.recalculateTotal(id, tx);
    });
    return this.findOne(id);
  }

  /** Move a draft purchase order with line items into pending status. */
  async submit(id: string) {
    const purchaseOrder = await this.findOne(id);
    this.assertDraft(purchaseOrder.status);
    if (purchaseOrder.items.length === 0) {
      throw new BadRequestException(
        'Add at least one line item before submitting the purchase order',
      );
    }

    const result = await this.prisma.purchaseOrder.updateMany({
      where: { id, status: PurchaseOrderStatus.DRAFT },
      data: { status: PurchaseOrderStatus.PENDING },
    });
    await this.notificationsService.notifyRoles(['ADMIN', 'MANAGER'], {
      type: NotificationType.PO_PENDING_APPROVAL,
      title: `Purchase Order Pending Approval`,
      message: `A new purchase order ${purchaseOrder.poNumber} is pending your approval.`,
      link: 'orders/' + id,
    });
    this.assertChanged(result.count, 'Purchase order is no longer a draft');
    return this.findOne(id);
  }

  /** Approve a pending purchase order and record the approver's comment. */
  async approve(id: string, approverId: string, comment?: string) {
    const result = await this.prisma.purchaseOrder.updateMany({
      where: { id, status: PurchaseOrderStatus.PENDING },
      data: {
        status: PurchaseOrderStatus.APPROVED,
        approvedBy: approverId,
        approvalComment: comment,
      },
    });
    if (result.count === 0) {
      await this.ensureExists(id);
      throw new ConflictException(
        'Only pending purchase orders can be approved',
      );
    }

    const approvedPo = await this.findOne(id);

    await this.notificationsService.notifyRoles(['ADMIN', 'MANAGER'], {
      type: NotificationType.PO_APPROVED,
      title: 'Purchase Order Approved',
      message: `Purchase order ${approvedPo.poNumber} has been approved by ${approvedPo.approver?.firstName}`,
      link: `/orders/${id}`,
    });
    return approvedPo;
  }

  /**
   * Receive approved goods, update purchase order quantities, inventory, and stock transactions.
   * The operation uses a serializable transaction to prevent concurrent receipt from overcommitting stock.
   */
  async receive(id: string, dto: ReceivePurchaseOrderDto, userId: string) {
    this.validateUniqueReceiptItems(dto);

    const result = await this.prisma.$transaction(
      async (tx) => {
        const purchaseOrder = await tx.purchaseOrder.findUnique({
          where: { id },
          include: { items: { include: { product: true } } },
        });
        if (!purchaseOrder) {
          throw new NotFoundException('Purchase order not found');
        }
        if (purchaseOrder.status !== PurchaseOrderStatus.APPROVED) {
          throw new ConflictException(
            'Only approved purchase orders can receive goods',
          );
        }

        const requestedItems = new Map(
          dto.items.map((item) => [item.itemId, item.quantity]),
        );
        const orderItemsById = new Map(
          purchaseOrder.items.map((item) => [item.id, item]),
        );

        for (const itemId of requestedItems.keys()) {
          if (!orderItemsById.has(itemId)) {
            throw new NotFoundException(
              'A purchase order line item was not found',
            );
          }
        }

        const receiptLines: {
          itemId: string;
          productId: string;
          quantity: number;
          unitPrice: Prisma.Decimal;
        }[] = [];

        for (const [itemId, quantity] of requestedItems) {
          const item = orderItemsById.get(itemId)!;
          if (item.quantityReceived + quantity > item.quantityOrdered) {
            throw new BadRequestException(
              `Received quantity exceeds the outstanding quantity for ${item.product.name}`,
            );
          }
          receiptLines.push({
            itemId,
            productId: item.productId,
            quantity,
            unitPrice: item.unitPrice,
          });
        }

        for (const item of purchaseOrder.items) {
          const receiptQuantity = requestedItems.get(item.id) ?? 0;
          const receivedAfterThisDelivery =
            item.quantityReceived + receiptQuantity;
          const update = await tx.purchaseOrderItem.updateMany({
            where: {
              id: item.id,
              purchaseOrderId: id,
              quantityReceived: item.quantityReceived,
            },
            data: {
              quantityReceived: { increment: receiptQuantity },
              quantityBackordered:
                item.quantityOrdered - receivedAfterThisDelivery,
            },
          });
          this.assertChanged(
            update.count,
            'Purchase order changed while goods were being received',
          );
        }

        for (const receipt of receiptLines) {
          const item = orderItemsById.get(receipt.itemId)!;
          const inventory = await tx.inventory.findUnique({
            where: {
              productId_warehouseId: {
                productId: receipt.productId,
                warehouseId: purchaseOrder.warehouseId,
              },
            },
          });
          const newQuantity =
            (inventory?.quantityOnHand ?? 0) + receipt.quantity;
          await tx.inventory.upsert({
            where: {
              productId_warehouseId: {
                productId: receipt.productId,
                warehouseId: purchaseOrder.warehouseId,
              },
            },
            create: {
              productId: receipt.productId,
              warehouseId: purchaseOrder.warehouseId,
              quantityOnHand: receipt.quantity,
              status: this.calculateInventoryStatus(
                receipt.quantity,
                item.product.reorderPoint,
              ),
              updatedById: userId,
            },
            update: {
              quantityOnHand: { increment: receipt.quantity },
              status: this.calculateInventoryStatus(
                newQuantity,
                item.product.reorderPoint,
              ),
              updatedById: userId,
            },
          });
        }

        const receiptTransaction = await tx.stockTransaction.create({
          data: {
            transactionType: TransactionType.RECEIPT,
            referenceNumber: `${purchaseOrder.poNumber}-${nanoid(6)}`,
            notes: `Goods received for purchase order ${purchaseOrder.poNumber}`,
            performedBy: userId,
            destinationWarehouseId: purchaseOrder.warehouseId,
            stockTransactionItems: {
              create: receiptLines.map((line) => ({
                productId: line.productId,
                quantity: line.quantity,
                unitCost: line.unitPrice,
                totalCost: Number(line.unitPrice) * line.quantity,
              })),
            },
          },
          include: { stockTransactionItems: true },
        });

        const fullyReceived = purchaseOrder.items.every(
          (item) =>
            item.quantityReceived + (requestedItems.get(item.id) ?? 0) ===
            item.quantityOrdered,
        );
        if (fullyReceived) {
          await tx.purchaseOrder.update({
            where: { id },
            data: { status: PurchaseOrderStatus.RECEIVED },
          });
        }

        const updatedPurchaseOrder = await tx.purchaseOrder.findUniqueOrThrow({
          where: { id },
          include: purchaseOrderInclude,
        });

        return {
          purchaseOrder: updatedPurchaseOrder,
          receiptTransaction,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 5000,
        timeout: 10000,
      },
    );

    try {
      await this.notificationsService.notifyRoles(['ADMIN', 'MANAGER'], {
        type: NotificationType.PO_RECEIVED,
        title: 'Purchase Order Received',
        message: `Purchase order ${result.purchaseOrder.poNumber} has been received.`,
        link: `/orders/${result.purchaseOrder.id}`,
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
    return result;
  }

  /** Confirm a purchase order exists and return a not-found error when it does not. */
  private async ensureExists(id: string) {
    const exists = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Purchase order not found');
    }
  }

  /** Verify that both the supplier and destination warehouse exist. */
  private async assertSupplierAndWarehouse(
    supplierId: string,
    warehouseId: string,
    tx: Prisma.TransactionClient | PrismaService,
  ) {
    const [supplier, warehouse] = await Promise.all([
      tx.supplier.findUnique({
        where: { id: supplierId },
        select: { id: true },
      }),
      tx.warehouse.findUnique({
        where: { id: warehouseId },
        select: { id: true },
      }),
    ]);
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }
    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }
  }

  /** Verify that every referenced product exists. */
  private async assertProducts(
    items: CreatePurchaseOrderItemDto[],
    tx: Prisma.TransactionClient,
  ) {
    const productIds = [...new Set(items.map((item) => item.productId))];
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    });
    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products were not found');
    }
  }

  /** Recalculate the purchase order total from all current line item totals. */
  private async recalculateTotal(
    purchaseOrderId: string,
    tx: Prisma.TransactionClient,
  ) {
    const items = await tx.purchaseOrderItem.findMany({
      where: { purchaseOrderId },
      select: { totalPrice: true },
    });
    const totalCents = items.reduce(
      (total, item) => total + Math.round(Number(item.totalPrice) * 100),
      0,
    );
    await tx.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: { totalAmount: totalCents / 100 },
    });
  }

  /** Reject edits or deletion unless the purchase order is still a draft. */
  private assertDraft(status: PurchaseOrderStatus) {
    if (status !== PurchaseOrderStatus.DRAFT) {
      throw new ConflictException(
        'Only draft purchase orders can be edited or deleted',
      );
    }
  }

  /** Require an optimistic update to affect exactly one row. */
  private assertChanged(count: number, message: string) {
    if (count !== 1) {
      throw new ConflictException(message);
    }
  }

  /** Convert an API line item into a purchase order item with calculated totals. */
  private toPurchaseOrderItem(item: CreatePurchaseOrderItemDto) {
    return {
      productId: item.productId,
      quantityOrdered: item.quantity,
      quantityBackordered: 0,
      unitPrice: item.unitPrice,
      totalPrice: this.calculateLineTotal(item.quantity, item.unitPrice),
    };
  }

  /** Sum prepared line items using integer cents to avoid decimal rounding drift. */
  private getTotal(
    items: ReturnType<PurchaseOrdersService['toPurchaseOrderItem']>[],
  ) {
    const totalCents = items.reduce(
      (total, item) => total + Math.round(item.totalPrice * 100),
      0,
    );
    return totalCents / 100;
  }

  /** Calculate a line total in decimal currency units, rounded to two decimal places. */
  private calculateLineTotal(quantity: number, unitPrice: number) {
    return Math.round(quantity * unitPrice * 100) / 100;
  }

  /** Reject purchase order payloads that contain the same product more than once. */
  private validateUniqueProducts(items: CreatePurchaseOrderItemDto[]) {
    const productIds = items.map((item) => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      throw new BadRequestException(
        'A product can only appear once in a purchase order',
      );
    }
  }

  /** Reject receipts that contain the same purchase order line item more than once. */
  private validateUniqueReceiptItems(dto: ReceivePurchaseOrderDto) {
    const itemIds = dto.items.map((item) => item.itemId);
    if (new Set(itemIds).size !== itemIds.length) {
      throw new BadRequestException(
        'A purchase order line item can only be received once per request',
      );
    }
  }

  /** Map a quantity and reorder point to the corresponding inventory status. */
  private calculateInventoryStatus(
    quantity: number,
    reorderPoint: number,
  ): InventoryStatus {
    if (quantity <= 0) {
      return InventoryStatus.OUT_OF_STOCK;
    }
    if (quantity <= reorderPoint) {
      return InventoryStatus.LOW_STOCK;
    }
    return InventoryStatus.IN_STOCK;
  }

  /** Generate a unique purchase order number using the date and a random suffix. */
  private generatePoNumber() {
    const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    return `PO-${date}-${nanoid(6).toUpperCase()}`;
  }
}
