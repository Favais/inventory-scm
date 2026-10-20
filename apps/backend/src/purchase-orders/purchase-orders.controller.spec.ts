import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { PurchaseOrdersController } from './purchase-orders.controller.js';
import { PurchaseOrdersService } from './purchase-orders.service.js';

describe('PurchaseOrdersController', () => {
  let controller: PurchaseOrdersController;
  let service: jest.Mocked<
    Pick<PurchaseOrdersService, 'create' | 'receive' | 'approve'>
  >;

  beforeEach(() => {
    service = {
      create: jest.fn(),
      receive: jest.fn(),
      approve: jest.fn(),
    };
    controller = new PurchaseOrdersController(
      service as unknown as PurchaseOrdersService,
    );
  });

  it('passes the authenticated user to purchase order creation', async () => {
    const dto = {
      supplierId: 'supplier-1',
      warehouseId: 'warehouse-1',
      items: [],
    };
    service.create.mockResolvedValue({ id: 'po-1' } as never);

    await expect(controller.create(dto, { id: 'creator-1' })).resolves.toEqual({
      id: 'po-1',
    });
    expect(service.create).toHaveBeenCalledWith(dto, 'creator-1');
  });

  it('passes the receiving user to the receipt operation', async () => {
    const dto = { items: [{ itemId: 'line-1', quantity: 2 }] };
    service.receive.mockResolvedValue({
      purchaseOrder: { id: 'po-1' },
    } as never);

    await expect(
      controller.receive('po-1', dto, { id: 'receiver-1' }),
    ).resolves.toEqual({ purchaseOrder: { id: 'po-1' } });
    expect(service.receive).toHaveBeenCalledWith('po-1', dto, 'receiver-1');
  });

  it('passes the approval comment and authenticated approver to the service', async () => {
    const dto = { comment: 'Reviewed pricing' };
    service.approve.mockResolvedValue({ id: 'po-1' } as never);

    await expect(
      controller.approve('po-1', dto, { id: 'manager-1' }),
    ).resolves.toEqual({ id: 'po-1' });
    expect(service.approve).toHaveBeenCalledWith(
      'po-1',
      'manager-1',
      'Reviewed pricing',
    );
  });
});
