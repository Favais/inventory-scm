'use client';

import DataTable from '@/components/tables/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { purchaseOrderColumns } from '@/features/purchase-orders/components/PurchaseOrderColumn';
import PurchaseOrderDetails from '@/features/purchase-orders/components/PurchaseOrderDetails';
import PurchaseOrderWizard from '@/features/purchase-orders/components/PurchaseOrderWizard';
import { usePurchaseOrders } from '@/features/purchase-orders/hooks/usePurchaseOrders';
import { useAppSelector } from '@/lib/redux/hooks';
import { PurchaseOrder } from '@/types/purchase-order.types';
import {
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const PAGE_SIZE = 20;

const OrdersPage = () => {
  const [status, setStatus] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(
    null,
  );
  const columns = useMemo(
    () => purchaseOrderColumns(setSelectedOrder),
    [],
  );

  const { user } = useAppSelector((state) => state.auth);
  const canCreateOrder = ['ADMIN', 'MANAGER', 'CLERK'].includes(
    user?.role ?? '',
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const query = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (status !== 'all') params.set('status', status);
    if (search) params.set('search', search);
    return params.toString();
  }, [page, search, status]);
  const { data: result, isLoading, isError, error } = usePurchaseOrders(query);

  const table = useReactTable({
    columns,
    data: result?.data ?? [],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className='flex h-full min-h-0 flex-col gap-3 p-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-semibold'>Purchase Orders</h1>
          <p className='text-sm text-muted-foreground'>
            Create orders, review approvals, and receive deliveries.
          </p>
        </div>
        {canCreateOrder && <PurchaseOrderWizard />}
      </div>

      <div className='flex flex-wrap items-center gap-3 rounded-xl bg-white p-3'>
        <div className='relative min-w-56 flex-1 sm:max-w-sm'>
          <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            aria-label='Search purchase orders'
            placeholder='Search PO number or supplier'
            value={searchInput}
            className='pl-9'
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        >
          <SelectTrigger className='w-48' aria-label='Filter by status'>
            <SelectValue placeholder='All statuses' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All statuses</SelectItem>
            <SelectItem value='DRAFT'>Draft</SelectItem>
            <SelectItem value='PENDING'>Pending approval</SelectItem>
            <SelectItem value='APPROVED'>Approved</SelectItem>
            <SelectItem value='RECEIVED'>Received</SelectItem>
            <SelectItem value='CANCELLED'>Cancelled</SelectItem>
          </SelectContent>
        </Select>
        {(searchInput || status !== 'all') && (
          <Button
            type='button'
            variant='ghost'
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setStatus('all');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
        <span className='ml-auto text-sm text-muted-foreground'>
          {result?.total ?? 0} orders
        </span>
      </div>

      {isError && (
        <p role='alert' className='px-2 text-sm text-red-600'>
          {error instanceof Error
            ? error.message
            : 'Unable to load purchase orders.'}
        </p>
      )}

      <div className='min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl bg-white p-2'>
        <DataTable
          table={table}
          columns={columns}
          isLoading={isLoading}
          page={page}
          onPageChange={setPage}
          hasNextPage={page * PAGE_SIZE < (result?.total ?? 0)}
        />
      </div>

      <PurchaseOrderDetails
        key={selectedOrder?.id ?? 'no-selected-order'}
        purchaseOrder={selectedOrder}
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      />
    </div>
  );
};

export default OrdersPage;
