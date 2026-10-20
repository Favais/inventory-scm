import { ConflictException, BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { InventoryStatus, Prisma, PurchaseOrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { PurchaseOrdersService } from './purchase-orders.service.js';

describe('PurchaseOrdersService', () => {
  let service: PurchaseOrdersService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      purchaseOrder: {
        findUnique: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: jest.fn(),
    } as unknown as PrismaService;
    service = new PurchaseOrdersService(prisma);
  });

  it('moves a draft order to pending on submit', async () => {
    const draft = {
      id: 'po-1',
      status: PurchaseOrderStatus.DRAFT,
      items: [{}],
    };
    const pending = { ...draft, status: PurchaseOrderStatus.PENDING };
    const findOne = jest
      .spyOn(service, 'findOne')
      .mockResolvedValueOnce(draft as never)
      .mockResolvedValueOnce(pending as never);
    const updateMany = jest
      .spyOn(prisma.purchaseOrder, 'updateMany')
      .mockResolvedValue({ count: 1 } as never);

    await expect(service.submit('po-1')).resolves.toEqual(pending);
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'po-1', status: PurchaseOrderStatus.DRAFT },
      data: { status: PurchaseOrderStatus.PENDING },
    });
    expect(findOne).toHaveBeenCalledTimes(2);
  });

  it('does not submit an empty draft', async () => {
    const findOne = jest.spyOn(service, 'findOne').mockResolvedValue({
      id: 'po-1',
      status: PurchaseOrderStatus.DRAFT,
      items: [],
    } as never);
    const updateMany = jest.spyOn(prisma.purchaseOrder, 'updateMany');

    await expect(service.submit('po-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(updateMany).not.toHaveBeenCalled();
    expect(findOne).toHaveBeenCalledTimes(1);
  });

  it('moves a pending order to approved and records the approver', async () => {
    const approved = {
      id: 'po-1',
      status: PurchaseOrderStatus.APPROVED,
    };
    const updateMany = jest
      .spyOn(prisma.purchaseOrder, 'updateMany')
      .mockResolvedValue({ count: 1 } as never);
    jest.spyOn(service, 'findOne').mockResolvedValue(approved as never);

    await expect(
      service.approve('po-1', 'manager-1', 'Reviewed terms'),
    ).resolves.toEqual(approved);
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'po-1', status: PurchaseOrderStatus.PENDING },
      data: {
        status: PurchaseOrderStatus.APPROVED,
        approvedBy: 'manager-1',
        approvalComment: 'Reviewed terms',
      },
    });
  });

  it('receives a partial delivery, records the backorder and updates inventory', async () => {
    const purchaseOrder = {
      id: 'po-1',
      poNumber: 'PO-100',
      status: PurchaseOrderStatus.APPROVED,
      warehouseId: 'warehouse-1',
      items: [
        {
          id: 'line-1',
          productId: 'product-1',
          quantityOrdered: 10,
          quantityReceived: 0,
          unitPrice: 12,
          product: { id: 'product-1', name: 'Widget', reorderPoint: 5 },
        },
      ],
    };
    const inventoryUpsertCalls: {
      create: {
        quantityOnHand: number;
        status: InventoryStatus;
        updatedById: string;
      };
    }[] = [];
    const transaction = {
      purchaseOrder: {
        findUnique: jest.fn().mockResolvedValue(purchaseOrder),
        update: jest.fn(),
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          ...purchaseOrder,
          items: [
            {
              ...purchaseOrder.items[0],
              quantityReceived: 4,
              quantityBackordered: 6,
            },
          ],
        }),
      },
      purchaseOrderItem: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      inventory: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn((input: (typeof inventoryUpsertCalls)[number]) => {
          inventoryUpsertCalls.push(input);
        }),
      },
      stockTransaction: {
        create: jest.fn().mockResolvedValue({ id: 'receipt-1' }),
      },
    };
    jest
      .spyOn(prisma, '$transaction')
      .mockImplementation((callback) =>
        callback(transaction as unknown as Prisma.TransactionClient),
      );

    await expect(
      service.receive(
        'po-1',
        { items: [{ itemId: 'line-1', quantity: 4 }] },
        'clerk-1',
      ),
    ).resolves.toMatchObject({
      purchaseOrder: { status: PurchaseOrderStatus.APPROVED },
    });

    expect(transaction.purchaseOrderItem.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'line-1',
        purchaseOrderId: 'po-1',
        quantityReceived: 0,
      },
      data: { quantityReceived: { increment: 4 }, quantityBackordered: 6 },
    });
    expect(inventoryUpsertCalls[0]?.create).toEqual({
      productId: 'product-1',
      warehouseId: 'warehouse-1',
      quantityOnHand: 4,
      status: InventoryStatus.LOW_STOCK,
      updatedById: 'clerk-1',
    });
    expect(transaction.stockTransaction.create).toHaveBeenCalled();
    expect(transaction.purchaseOrder.update).not.toHaveBeenCalled();
  });

  it('rejects receiving more than the outstanding quantity', async () => {
    const transaction = {
      purchaseOrder: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'po-1',
          status: PurchaseOrderStatus.APPROVED,
          items: [
            {
              id: 'line-1',
              productId: 'product-1',
              quantityOrdered: 5,
              quantityReceived: 3,
              product: { name: 'Widget' },
            },
          ],
        }),
      },
    };
    jest
      .spyOn(prisma, '$transaction')
      .mockImplementation((callback) =>
        callback(transaction as unknown as Prisma.TransactionClient),
      );

    await expect(
      service.receive(
        'po-1',
        { items: [{ itemId: 'line-1', quantity: 3 }] },
        'clerk-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('marks an order received after the final outstanding quantity arrives', async () => {
    const transaction = {
      purchaseOrder: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'po-1',
          poNumber: 'PO-100',
          status: PurchaseOrderStatus.APPROVED,
          warehouseId: 'warehouse-1',
          items: [
            {
              id: 'line-1',
              productId: 'product-1',
              quantityOrdered: 5,
              quantityReceived: 3,
              unitPrice: 12,
              product: { name: 'Widget', reorderPoint: 5 },
            },
          ],
        }),
        update: jest.fn(),
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: 'po-1',
          status: PurchaseOrderStatus.RECEIVED,
        }),
      },
      purchaseOrderItem: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      inventory: {
        findUnique: jest.fn().mockResolvedValue({
          quantityOnHand: 3,
        }),
        upsert: jest.fn(),
      },
      stockTransaction: {
        create: jest.fn().mockResolvedValue({ id: 'receipt-2' }),
      },
    };
    jest
      .spyOn(prisma, '$transaction')
      .mockImplementation((callback) =>
        callback(transaction as unknown as Prisma.TransactionClient),
      );

    await expect(
      service.receive(
        'po-1',
        { items: [{ itemId: 'line-1', quantity: 2 }] },
        'clerk-1',
      ),
    ).resolves.toMatchObject({
      purchaseOrder: { status: PurchaseOrderStatus.RECEIVED },
    });
    expect(transaction.purchaseOrder.update).toHaveBeenCalledWith({
      where: { id: 'po-1' },
      data: { status: PurchaseOrderStatus.RECEIVED },
    });
    expect(transaction.purchaseOrderItem.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          quantityReceived: { increment: 2 },
          quantityBackordered: 0,
        },
      }),
    );
  });

  it('rejects approval when the order is not pending', async () => {
    const updateMany = jest
      .spyOn(prisma.purchaseOrder, 'updateMany')
      .mockResolvedValue({ count: 0 } as never);
    jest
      .spyOn(prisma.purchaseOrder, 'findUnique')
      .mockResolvedValue({ id: 'po-1' } as never);

    await expect(service.approve('po-1', 'manager-1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(updateMany).toHaveBeenCalledTimes(1);
  });
});
