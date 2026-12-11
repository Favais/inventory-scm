'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  usePurchaseOrderOptions,
  useCreatePurchaseOrder,
} from '../hooks/usePurchaseOrders';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Product } from '@/types/product.types';
import { PurchaseOrderInput } from '@/types/purchase-order.types';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import useProducts from '@/features/products/hooks/useProducts';

interface ProductListResponse {
  products: Product[];
}

interface DraftItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

const currency = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
});

const PurchaseOrderWizard = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<DraftItem[]>([]);
  const [newProductId, setNewProductId] = useState('');
  const { data: options, isLoading: loadingSuppliers } =
    usePurchaseOrderOptions();
  const { data: warehouses, isLoading: loadingWarehouses } = useWarehouses();
  const { data: productResponse, isLoading: loadingProducts } = useProducts('');
  const createPurchaseOrder = useCreatePurchaseOrder();
  const products = productResponse?.products ?? [];

  const resetForm = () => {
    setStep(1);
    setSupplierId('');
    setWarehouseId('');
    setExpectedDelivery('');
    setNotes('');
    setItems([]);
    setNewProductId('');
  };

  const addItem = () => {
    const product = products.find((entry) => entry.id === newProductId);
    if (!product || items.some((item) => item.productId === product.id)) {
      return;
    }
    setItems((current) => [
      ...current,
      {
        productId: product.id,
        quantity: 1,
        unitPrice: Number(product.unitPrice),
      },
    ]);
    setNewProductId('');
  };

  const updateItem = (
    productId: string,
    field: 'quantity' | 'unitPrice',
    value: number,
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, [field]: value } : item,
      ),
    );
  };

  const submitOrder = async () => {
    const payload: PurchaseOrderInput = {
      supplierId,
      warehouseId,
      expectedDelivery: expectedDelivery || undefined,
      notes: notes.trim() || undefined,
      items,
    };
    try {
      await createPurchaseOrder.mutateAsync(payload);
      toast.success('Purchase order draft created');
      resetForm();
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not create purchase order',
      );
    }
  };

  const selectedSupplier = options?.suppliers.find(
    (supplier) => supplier.id === supplierId,
  );
  const selectedWarehouse = warehouses?.find(
    (warehouse) => warehouse.id === warehouseId,
  );
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const canContinueFromDetails = Boolean(supplierId && warehouseId);
  const canContinueFromItems =
    items.length > 0 &&
    items.every(
      (item) =>
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.unitPrice) &&
        item.unitPrice >= 0,
    );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          New Purchase Order
        </Button>
      </DialogTrigger>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>Create Purchase Order</DialogTitle>
          <DialogDescription>
            Step {step} of 3{' · '}
            {step === 1
              ? 'Order details'
              : step === 2
                ? 'Line items'
                : 'Review and create draft'}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor='po-supplier'>Supplier</FieldLabel>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger id='po-supplier' className='w-full'>
                  <SelectValue
                    placeholder={
                      loadingSuppliers
                        ? 'Loading suppliers...'
                        : 'Select supplier'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {options?.suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} ({supplier.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!loadingSuppliers && options?.suppliers.length === 0 && (
                <p className='text-sm text-muted-foreground'>
                  No active suppliers are available.
                </p>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor='po-warehouse'>
                Receiving warehouse
              </FieldLabel>
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger id='po-warehouse' className='w-full'>
                  <SelectValue
                    placeholder={
                      loadingWarehouses
                        ? 'Loading warehouses...'
                        : 'Select warehouse'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {warehouses?.map((warehouse) => (
                    <SelectItem key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='po-expected-delivery'>
                Expected delivery
              </FieldLabel>
              <Input
                id='po-expected-delivery'
                type='date'
                value={expectedDelivery}
                onChange={(event) => setExpectedDelivery(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor='po-notes'>Notes</FieldLabel>
              <Textarea
                id='po-notes'
                maxLength={1000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder='Add any delivery or order notes'
              />
            </Field>
          </FieldGroup>
        )}

        {step === 2 && (
          <div className='space-y-4'>
            <div className='flex gap-2'>
              <Select value={newProductId} onValueChange={setNewProductId}>
                <SelectTrigger className='w-full'>
                  <SelectValue
                    placeholder={
                      loadingProducts
                        ? 'Loading products...'
                        : 'Choose a product'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {products
                    .filter(
                      (product) =>
                        product.isActive &&
                        !items.some((item) => item.productId === product.id),
                    )
                    .map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.sku})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                type='button'
                variant='outline'
                onClick={addItem}
                disabled={!newProductId}
              >
                Add item
              </Button>
            </div>
            {items.length === 0 ? (
              <p className='rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground'>
                Add at least one product to this order.
              </p>
            ) : (
              <div className='space-y-3'>
                {items.map((item) => {
                  const product = products.find(
                    (entry) => entry.id === item.productId,
                  );
                  return (
                    <div
                      key={item.productId}
                      className='grid items-end gap-3 rounded-md border p-3 sm:grid-cols-[minmax(0,1fr)_110px_140px_auto]'
                    >
                      <div className='min-w-0'>
                        <p className='truncate font-medium'>{product?.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {product?.sku} · {product?.unitOfMeasure}
                        </p>
                      </div>
                      <Field>
                        <FieldLabel htmlFor={`po-qty-${item.productId}`}>
                          Quantity
                        </FieldLabel>
                        <Input
                          id={`po-qty-${item.productId}`}
                          type='number'
                          min={1}
                          step={1}
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(
                              item.productId,
                              'quantity',
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor={`po-price-${item.productId}`}>
                          Unit price
                        </FieldLabel>
                        <Input
                          id={`po-price-${item.productId}`}
                          type='number'
                          min={0}
                          step='0.01'
                          value={item.unitPrice}
                          onChange={(event) =>
                            updateItem(
                              item.productId,
                              'unitPrice',
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        aria-label={`Remove ${product?.name ?? 'product'}`}
                        onClick={() =>
                          setItems((current) =>
                            current.filter(
                              (entry) => entry.productId !== item.productId,
                            ),
                          )
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  );
                })}
                <p className='text-right font-semibold'>
                  Total: {currency.format(total)}
                </p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className='space-y-4'>
            <div className='grid gap-3 rounded-md border p-4 sm:grid-cols-2'>
              <p>
                <span className='text-muted-foreground'>Supplier: </span>
                {selectedSupplier?.name}
              </p>
              <p>
                <span className='text-muted-foreground'>Warehouse: </span>
                {selectedWarehouse?.name}
              </p>
              <p>
                <span className='text-muted-foreground'>
                  Expected delivery:{' '}
                </span>
                {expectedDelivery || 'Not specified'}
              </p>
              <p>
                <span className='text-muted-foreground'>Lines: </span>
                {items.length}
              </p>
              {notes && (
                <p className='sm:col-span-2'>
                  <span className='text-muted-foreground'>Notes: </span>
                  {notes}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              {items.map((item) => {
                const product = products.find(
                  (entry) => entry.id === item.productId,
                );
                return (
                  <div
                    key={item.productId}
                    className='flex justify-between gap-3 text-sm'
                  >
                    <span>
                      {product?.name} × {item.quantity}
                    </span>
                    <span>
                      {currency.format(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                );
              })}
              <div className='flex justify-between border-t pt-2 font-semibold'>
                <span>Total</span>
                <span>{currency.format(total)}</span>
              </div>
            </div>
            <p className='text-sm text-muted-foreground'>
              Creating the order saves it as a draft. Submit it after reviewing
              to request approval.
            </p>
          </div>
        )}

        <DialogFooter className='flex-row justify-between sm:justify-between'>
          <Button
            type='button'
            variant='outline'
            onClick={() => (step === 1 ? setOpen(false) : setStep(step - 1))}
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </Button>
          {step < 3 ? (
            <Button
              type='button'
              disabled={
                (step === 1 && !canContinueFromDetails) ||
                (step === 2 && !canContinueFromItems)
              }
              onClick={() => setStep(step + 1)}
            >
              Continue
            </Button>
          ) : (
            <Button
              type='button'
              disabled={createPurchaseOrder.isPending}
              onClick={submitOrder}
            >
              {createPurchaseOrder.isPending ? 'Creating...' : 'Create draft'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseOrderWizard;
