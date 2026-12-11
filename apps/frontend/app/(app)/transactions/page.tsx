'use client';

import DataTable from '@/components/tables/DataTable';
import Filter from '@/components/tables/Filter';
import { transactionColumns } from '@/features/transactions/components/transactionColumns';
import { useTransactions } from '@/features/transactions/hooks/useTransactions';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import type {
  StockTransactionType,
  TransactionFilters,
} from '@/types/transaction.types';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

const transactionTypeOptions: {
  label: string;
  value: StockTransactionType;
}[] = [
  { label: 'Issue', value: 'ISSUE' },
  { label: 'Receipt', value: 'RECEIPT' },
  { label: 'Transfer', value: 'TRANSFER' },
  { label: 'Adjustment', value: 'ADJUSTMENT' },
];

const TransactionsPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const {
    data: transactions,
    isLoading,
    isError,
    error,
  } = useTransactions(query);
  const { data: warehouses } = useWarehouses();
  console.log(transactions);

  const filters = useMemo<TransactionFilters>(
    () => ({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      transactionType: searchParams.get('transactionType') ?? undefined,
      warehouseId: searchParams.get('warehouseId') ?? undefined,
      referenceNumber: searchParams.get('referenceNumber') ?? undefined,
    }),
    [searchParams],
  );

  const updateFilters = useCallback(
    (nextFilters: TransactionFilters) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (
          value === undefined ||
          value === null ||
          value === '' ||
          value === 'all'
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      params.set('page', '1');
      router.replace(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  const changePage = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', String(page));
      router.replace(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  const resetFilters = useCallback(() => {
    router.replace(`${pathname}?page=1`);
  }, [pathname, router]);

  const filtersSetup = useMemo(
    () => [
      {
        id: 'transactionType',
        label: 'Transaction Type',
        type: 'select',
        options: transactionTypeOptions,
      },
      {
        id: 'warehouseId',
        label: 'Warehouse',
        type: 'select',
        options:
          warehouses?.map((warehouse) => ({
            value: warehouse.id,
            label: warehouse.name,
          })) ?? [],
      },
      {
        id: 'referenceNumber',
        label: 'Reference Number',
        type: 'text',
      },
    ],
    [warehouses],
  );

  const table = useReactTable({
    columns: transactionColumns,
    data: transactions ?? [],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className='flex h-full min-h-0 flex-col p-2'>
      <div className='flex items-center justify-between gap-2 p-2'>
        <div>
          <h1 className='text-2xl font-semibold'>Transactions</h1>
          <p className='text-sm text-muted-foreground'>
            Review and filter stock transactions.
          </p>
        </div>
        <Filter<TransactionFilters>
          table={table}
          filtersSetup={filtersSetup}
          value={filters}
          applyFilters={updateFilters}
          resetFilters={resetFilters}
        />
      </div>
      {isError && (
        <p role='alert' className='px-2 py-3 text-sm text-red-600'>
          {error instanceof Error
            ? error.message
            : 'Unable to load transactions.'}
        </p>
      )}
      <div className='min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl bg-white p-2'>
        <DataTable
          table={table}
          columns={transactionColumns}
          isLoading={isLoading}
          page={filters.page}
          onPageChange={changePage}
          hasNextPage={(transactions?.length ?? 0) >= filters.limit}
        />
      </div>
    </div>
  );
};

export default TransactionsPage;
