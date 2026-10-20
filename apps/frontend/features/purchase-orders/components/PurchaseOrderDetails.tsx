'use client';

import SpinLoader from '@/components/SpinLoader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  usePurchaseOrderActions,
} from '@/features/purchase-orders/hooks/usePurchaseOrders';
import { useAppSelector } from '@/lib/redux/hooks';
import { PurchaseOrder } from '@/types/purchase-order.types';
import { useState } from 'react';
import { toast } from 'sonner';

const currency = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
});

const PurchaseOrderDetails = ({
  purchaseOrder,
  open,
  onOpenChange,
}: {
  purchaseOrder: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [approvalComment, setApprovalComment] = useState('');
  const [receiveQuantities, setReceiveQuantities] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      (purchaseOrder?.items ?? []).map((item) => [
        item.id,
        String(item.quantityOrdered - item.quantityReceived),
      ]),
    ),
  );
  const { user } = useAppSelector((state) => state.auth);
  const actions = usePurchaseOrderActions();

  if (!purchaseOrder) return null;

  const handleSubmitForApproval = async () => {
    try {
      await actions.submit.mutateAsync(purchaseOrder.id);
      toast.success('Purchase order submitted for approval');
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not submit purchase order',
      );
    }
  };

  const handleApprove = async () => {
    try {
      await actions.approve.mutateAsync({
        id: purchaseOrder.id,
        comment: approvalComment.trim(),
      });
      toast.success('Purchase order approved');
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not approve purchase order',
      );
    }
  };

  const handleReceive = async () => {
    const items = purchaseOrder.items.flatMap((item) => {
      const quantity = Number(receiveQuantities[item.id] ?? 0);
      if (!Number.isInteger(quantity) || quantity < 0) return [];
      return quantity > 0 ? [{ itemId: item.id, quantity }] : [];
    });
    const invalidLine = purchaseOrder.items.some((item) => {
      const quantity = Number(receiveQuantities[item.id] ?? 0);
      return (
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > item.quantityOrdered - item.quantityReceived
      );
    });
    if (invalidLine || items.length === 0) {
      toast.error('Enter a valid positive quantity for at least one line item');
      return;
    }

    try {
      const result = await actions.receive.mutateAsync({
        id: purchaseOrder.id,
        items,
      });
      const remaining = result.purchaseOrder?.items?.reduce(
        (sum: number, item: { quantityBackordered: number }) =>
          sum + item.quantityBackordered,
        0,
      );
      toast.success(
        remaining > 0
          ? `Receipt recorded. ${remaining} unit(s) remain backordered.`
          : 'Purchase order fully received',
      );
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not record receipt',
      );
    }
  };

  const remainingTotal = purchaseOrder.items.reduce(
    (total, item) =>
      total + Math.max(item.quantityOrdered - item.quantityReceived, 0),
    0,
  );
  const isPending =
    actions.submit.isPending ||
    actions.approve.isPending ||
    actions.receive.isPending;
  const canCreateOrReceive = ['ADMIN', 'MANAGER', 'CLERK'].includes(
    user?.role ?? '',
  );
  const canApprove = ['ADMIN', 'MANAGER'].includes(user?.role ?? '');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>{purchaseOrder.poNumber}</DialogTitle>
          <DialogDescription>
            {purchaseOrder.supplier.name} · {purchaseOrder.warehouse.name} ·{' '}
            <Badge variant='outline'>
              {purchaseOrder.status.replaceAll('_', ' ')}
            </Badge>
          </DialogDescription>
        </DialogHeader>

        <div className='grid gap-2 text-sm sm:grid-cols-2'>
          <p>
            <span className='text-muted-foreground'>Order date: </span>
            {new Date(purchaseOrder.orderDate).toLocaleDateString()}
          </p>
          <p>
            <span className='text-muted-foreground'>Expected: </span>
            {purchaseOrder.expectedDelivery
              ? new Date(purchaseOrder.expectedDelivery).toLocaleDateString()
              : 'Not specified'}
          </p>
          <p>
            <span className='text-muted-foreground'>Created by: </span>
            {purchaseOrder.creator.firstName} {purchaseOrder.creator.lastName}
          </p>
          {purchaseOrder.approver && (
            <p>
              <span className='text-muted-foreground'>Approved by: </span>
              {purchaseOrder.approver.firstName} {purchaseOrder.approver.lastName}
            </p>
          )}
        </div>

        <div className='overflow-x-auto rounded-md border'>
          <table className='w-full text-sm'>
            <thead className='border-b bg-muted/40'>
              <tr>
                <th className='p-2 text-left'>Product</th>
                <th className='p-2 text-right'>Ordered</th>
                <th className='p-2 text-right'>Received</th>
                <th className='p-2 text-right'>Backordered</th>
                <th className='p-2 text-right'>Unit price</th>
                {purchaseOrder.status === 'APPROVED' && (
                  <th className='p-2 text-right'>Receive now</th>
                )}
              </tr>
            </thead>
            <tbody>
              {purchaseOrder.items.map((item) => {
                const remaining = Math.max(
                  item.quantityOrdered - item.quantityReceived,
                  0,
                );
                return (
                  <tr key={item.id} className='border-b last:border-0'>
                    <td className='p-2'>
                      <p className='font-medium'>{item.product.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {item.product.sku}
                      </p>
                    </td>
                    <td className='p-2 text-right'>{item.quantityOrdered}</td>
                    <td className='p-2 text-right'>{item.quantityReceived}</td>
                    <td className='p-2 text-right'>
                      {item.quantityBackordered}
                    </td>
                    <td className='p-2 text-right'>
                      {currency.format(Number(item.unitPrice))}
                    </td>
                    {purchaseOrder.status === 'APPROVED' && (
                      <td className='p-2'>
                        <Input
                          aria-label={`Receive ${item.product.name}`}
                          type='number'
                          min={0}
                          max={remaining}
                          step={1}
                          className='ml-auto w-24'
                          value={receiveQuantities[item.id] ?? '0'}
                          disabled={remaining === 0}
                          onChange={(event) =>
                            setReceiveQuantities((current) => ({
                              ...current,
                              [item.id]: event.target.value,
                            }))
                          }
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className='flex justify-between text-sm font-semibold'>
          <span>Total</span>
          <span>{currency.format(Number(purchaseOrder.totalAmount))}</span>
        </div>

        {purchaseOrder.notes && (
          <p className='text-sm'>
            <span className='text-muted-foreground'>Notes: </span>
            {purchaseOrder.notes}
          </p>
        )}

        {purchaseOrder.approvalComment && (
          <p className='rounded-md bg-muted/50 p-3 text-sm'>
            <span className='font-medium'>Approval comment: </span>
            {purchaseOrder.approvalComment}
          </p>
        )}

        {purchaseOrder.status === 'PENDING' && canApprove && (
          <Field>
            <FieldLabel htmlFor='po-approval-comment'>
              Approval comment (optional)
            </FieldLabel>
            <Textarea
              id='po-approval-comment'
              maxLength={1000}
              value={approvalComment}
              onChange={(event) => setApprovalComment(event.target.value)}
              placeholder='Add a note with your approval'
            />
          </Field>
        )}

        <DialogFooter>
          {purchaseOrder.status === 'DRAFT' && canCreateOrReceive && (
            <Button
              type='button'
              disabled={isPending}
              onClick={handleSubmitForApproval}
            >
              {actions.submit.isPending ? <SpinLoader /> : 'Submit for approval'}
            </Button>
          )}
          {purchaseOrder.status === 'PENDING' && canApprove && (
            <Button
              type='button'
              disabled={isPending}
              onClick={handleApprove}
            >
              {actions.approve.isPending ? <SpinLoader /> : 'Approve order'}
            </Button>
          )}
          {purchaseOrder.status === 'APPROVED' &&
            remainingTotal > 0 &&
            canCreateOrReceive && (
            <Button
              type='button'
              disabled={isPending}
              onClick={handleReceive}
            >
              {actions.receive.isPending ? <SpinLoader /> : 'Record receipt'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseOrderDetails;
