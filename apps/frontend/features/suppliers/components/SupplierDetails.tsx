'use client';

import SpinLoader from '@/components/SpinLoader';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSupplier } from '@/features/suppliers/hooks/useSuppliers';

const SupplierDetails = ({
  supplierId,
  open,
  onOpenChange,
}: {
  supplierId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const {
    data: supplier,
    isLoading,
    isError,
    error,
  } = useSupplier(supplierId, open);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>{supplier?.name ?? 'Supplier details'}</DialogTitle>
          <DialogDescription>
            Contact information and purchase-order fulfillment performance.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className='flex justify-center py-10'>
            <SpinLoader />
          </div>
        ) : isError ? (
          <p role='alert' className='text-sm text-red-600'>
            {error instanceof Error
              ? error.message
              : 'Unable to load supplier details.'}
          </p>
        ) : supplier ? (
          <div className='space-y-5'>
            <div className='flex items-center justify-between'>
              <p className='text-sm text-muted-foreground'>{supplier.code}</p>
              <Badge variant='outline'>
                {supplier.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <section className='grid gap-3 rounded-lg border p-4 text-sm sm:grid-cols-2'>
              <div>
                <p className='text-muted-foreground'>Contact</p>
                <p>{supplier.contactPerson || 'Not provided'}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Email</p>
                <p>{supplier.email || 'Not provided'}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Phone</p>
                <p>{supplier.phone || 'Not provided'}</p>
              </div>
              <div>
                <p className='text-muted-foreground'>Payment terms</p>
                <p>{supplier.paymentTerms || 'Not provided'}</p>
              </div>
              <div className='sm:col-span-2'>
                <p className='text-muted-foreground'>Address</p>
                <p>{supplier.address || 'Not provided'}</p>
              </div>
            </section>
            <section className='space-y-3'>
              <h3 className='font-medium'>Performance to date</h3>
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                <Metric label='Purchase orders' value={supplier.performance.totalOrders} />
                <Metric label='Received' value={supplier.performance.receivedOrders} />
                <Metric label='Open' value={supplier.performance.openOrders} />
                <Metric
                  label='Backordered units'
                  value={supplier.performance.unitsBackordered}
                />
              </div>
              <div className='space-y-2 rounded-lg border p-4'>
                <div className='flex justify-between text-sm'>
                  <span>Unit fulfillment</span>
                  <span>{supplier.performance.fulfillmentRate.toFixed(1)}%</span>
                </div>
                <div
                  role='progressbar'
                  aria-label='Unit fulfillment'
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(
                    100,
                    supplier.performance.fulfillmentRate,
                  )}
                  className='h-2 overflow-hidden rounded-full bg-muted'
                >
                  <div
                    className='h-full rounded-full bg-primary transition-[width]'
                    style={{
                      width: `${Math.min(
                        100,
                        supplier.performance.fulfillmentRate,
                      )}%`,
                    }}
                  />
                </div>
                <p className='text-xs text-muted-foreground'>
                  {supplier.performance.unitsReceived.toLocaleString()} of{' '}
                  {supplier.performance.unitsOrdered.toLocaleString()} ordered
                  units received.
                </p>
              </div>
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

const Metric = ({ label, value }: { label: string; value: number }) => (
  <div className='rounded-lg border p-3'>
    <p className='text-xs text-muted-foreground'>{label}</p>
    <p className='mt-1 text-lg font-semibold'>{value.toLocaleString()}</p>
  </div>
);

export default SupplierDetails;
