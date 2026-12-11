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
import { supplierColumns } from '@/features/suppliers/components/SupplierColumns';
import SupplierDetails from '@/features/suppliers/components/SupplierDetails';
import SupplierFormDialog from '@/features/suppliers/components/SupplierFormDialog';
import {
  useDeactivateSupplier,
  useSuppliers,
} from '@/features/suppliers/hooks/useSuppliers';
import { useAppSelector } from '@/lib/redux/hooks';
import { Supplier } from '@/types/supplier.types';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Search, Truck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const PAGE_SIZE = 20;

const SuppliersPage = () => {
  const [status, setStatus] = useState('active');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [supplierToEdit, setSupplierToEdit] = useState<Supplier | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [supplierToView, setSupplierToView] = useState<string | null>(null);
  const { user } = useAppSelector((state) => state.auth);
  const deactivateSupplier = useDeactivateSupplier();
  const canEdit = ['ADMIN', 'MANAGER'].includes(user?.role ?? '');
  const canDeactivate = ['ADMIN', 'MANAGER'].includes(user?.role ?? '');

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
  const {
    data: result,
    isLoading,
    isError,
    error,
  } = useSuppliers(query);

  const deactivate = deactivateSupplier.mutateAsync;
  const onDeactivate = useCallback(
    async (supplier: Supplier) => {
      if (
        !window.confirm(
          `Deactivate ${supplier.name}? Existing purchase-order history will be retained.`,
        )
      ) {
        return;
      }

      try {
        await deactivate(supplier.id);
        toast.success(`${supplier.name} deactivated`);
      } catch (deactivationError) {
        toast.error(
          deactivationError instanceof Error
            ? deactivationError.message
            : 'Unable to deactivate supplier',
        );
      }
    },
    [deactivate],
  );

  const columns = useMemo(
    () =>
      supplierColumns({
        onView: (supplier) => setSupplierToView(supplier.id),
        onEdit: (supplier) => {
          setSupplierToEdit(supplier);
          setIsFormOpen(true);
        },
        onDeactivate,
        canEdit,
        canDeactivate,
      }),
    [canDeactivate, canEdit, onDeactivate],
  );
  const table = useReactTable({
    columns,
    data: result?.data ?? [],
    getCoreRowModel: getCoreRowModel(),
  });

  const openCreateForm = () => {
    setSupplierToEdit(null);
    setIsFormOpen(true);
  };

  return (
    <div className='flex h-full min-h-0 flex-col gap-3 p-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-semibold'>Suppliers</h1>
          <p className='text-sm text-muted-foreground'>
            Manage supplier contacts and track purchase-order fulfillment.
          </p>
        </div>
        {canEdit && <Button onClick={openCreateForm}>Add supplier</Button>}
      </div>

      <div className='flex flex-wrap items-center gap-3 rounded-xl bg-white p-3'>
        <div className='relative min-w-56 flex-1 sm:max-w-sm'>
          <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            aria-label='Search suppliers'
            placeholder='Search name, code, or contact'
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
          <SelectTrigger className='w-40' aria-label='Filter suppliers by status'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='active'>Active</SelectItem>
            <SelectItem value='inactive'>Inactive</SelectItem>
            <SelectItem value='all'>All suppliers</SelectItem>
          </SelectContent>
        </Select>
        {(searchInput || status !== 'active') && (
          <Button
            type='button'
            variant='ghost'
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setStatus('active');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
        <span className='ml-auto text-sm text-muted-foreground'>
          {result?.total ?? 0} suppliers
        </span>
      </div>

      {isError && (
        <p role='alert' className='px-2 text-sm text-red-600'>
          {error instanceof Error ? error.message : 'Unable to load suppliers.'}
        </p>
      )}

      <div className='min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl bg-white p-2'>
        {result?.data.length === 0 && !isLoading ? (
          <div className='flex h-full flex-col items-center justify-center gap-2 text-center'>
            <Truck className='size-8 text-muted-foreground' />
            <p className='font-medium'>No suppliers found</p>
            <p className='text-sm text-muted-foreground'>
              Add a supplier or adjust your search and status filters.
            </p>
          </div>
        ) : (
          <DataTable
            table={table}
            columns={columns}
            isLoading={isLoading}
            page={page}
            onPageChange={setPage}
            hasNextPage={page * PAGE_SIZE < (result?.total ?? 0)}
          />
        )}
      </div>

      <SupplierFormDialog
        open={isFormOpen}
        supplier={supplierToEdit}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setSupplierToEdit(null);
        }}
      />
      <SupplierDetails
        supplierId={supplierToView}
        open={supplierToView !== null}
        onOpenChange={(open) => {
          if (!open) setSupplierToView(null);
        }}
      />
    </div>
  );
};

export default SuppliersPage;
