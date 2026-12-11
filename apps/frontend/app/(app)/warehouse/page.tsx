'use client';

import Search from '@/components/dashboard/Search';
import DataTable from '@/components/tables/DataTable';
import AddWarehouse from '@/features/warehouse/components/AddWarehouse';
import { warehouseColumns } from '@/features/warehouse/components/warehouseColumns';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import React, { useState } from 'react';

const Page = () => {
  const { data: warehouses, isLoading } = useWarehouses();
  const [search, setSearch] = useState('');
  console.log(warehouses);

  const warehouseTable = useReactTable({
    columns: warehouseColumns,
    data: warehouses ?? [],
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { globalFilter: search },
  });

  return (
    <div className='flex flex-col h-full min-h-0 p-2'>
      <div className='flex justify-between p-2'>
        <h1 className='text-2xl font-semibold'>Warehouse</h1>
        <div className='flex gap-2'>
          <Search
            search={search}
            setSearch={setSearch}
            placeholder='Search warehouses'
          />
          <AddWarehouse />
        </div>
      </div>
      <div className='min-h-0 flex-1 bg-white p-2 rounded-2xl'>
        <DataTable
          table={warehouseTable}
          columns={warehouseColumns}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default Page;
