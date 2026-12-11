import { NotFoundException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { PurchaseOrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { SuppliersService } from './suppliers.service.js';

describe('SuppliersService', () => {
  let service: SuppliersService;
  let prisma: {
    supplier: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
    purchaseOrder: { groupBy: jest.Mock };
    purchaseOrderItem: { aggregate: jest.Mock };
  };

  beforeEach(() => {
    prisma = {
      supplier: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
      purchaseOrder: { groupBy: jest.fn() },
      purchaseOrderItem: { aggregate: jest.fn() },
    };
    service = new SuppliersService(prisma as unknown as PrismaService);
  });

  it('creates suppliers with a normalized unique code', async () => {
    const created = { id: 'supplier-1', code: 'SUP-01', name: 'Acme' };
    prisma.supplier.create.mockResolvedValue(created);

    await expect(
      service.create({ code: ' sup-01 ', name: ' Acme ' }),
    ).resolves.toEqual(created);
    expect(prisma.supplier.create).toHaveBeenCalledWith({
      data: { code: 'SUP-01', name: 'Acme' },
    });
  });

  it('searches and paginates supplier records', async () => {
    const supplier = { id: 'supplier-1', name: 'Acme' };
    prisma.supplier.findMany.mockResolvedValue([supplier]);
    prisma.supplier.count.mockResolvedValue(1);

    await expect(
      service.findAll({
        search: ' Acme ',
        status: 'active',
        page: 2,
        limit: 10,
      }),
    ).resolves.toEqual({
      data: [supplier],
      total: 1,
      page: 2,
      limit: 10,
    });
    expect(prisma.supplier.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          isActive: true,
          OR: [
            { code: { contains: 'Acme', mode: 'insensitive' } },
            { name: { contains: 'Acme', mode: 'insensitive' } },
            { contactPerson: { contains: 'Acme', mode: 'insensitive' } },
            { email: { contains: 'Acme', mode: 'insensitive' } },
          ],
        },
        skip: 10,
        take: 10,
      }),
    );
  });

  it('returns supplier fulfillment performance from purchase-order history', async () => {
    prisma.supplier.findUnique.mockResolvedValue({
      id: 'supplier-1',
      name: 'Acme',
    });
    prisma.purchaseOrder.groupBy.mockResolvedValue([
      { status: PurchaseOrderStatus.RECEIVED, _count: { _all: 2 } },
      { status: PurchaseOrderStatus.APPROVED, _count: { _all: 1 } },
    ]);
    prisma.purchaseOrderItem.aggregate.mockResolvedValue({
      _sum: {
        quantityOrdered: 20,
        quantityReceived: 15,
        quantityBackordered: 5,
      },
    });

    await expect(service.findOne('supplier-1')).resolves.toMatchObject({
      performance: {
        totalOrders: 3,
        receivedOrders: 2,
        openOrders: 1,
        unitsOrdered: 20,
        unitsReceived: 15,
        unitsBackordered: 5,
        fulfillmentRate: 75,
      },
    });
  });

  it('reports a missing supplier', async () => {
    prisma.supplier.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
