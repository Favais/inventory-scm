'use client';

import Search from '@/components/dashboard/Search';
import DataTable from '@/components/tables/DataTable';
import { warehouseColumns } from '@/features/warehouse/components/warehouseColumns';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import React from 'react';

const Page = () => {
  const { data: warehouses, isLoading } = useWarehouses();
  console.log(warehouses);

  const warehouseTable = useReactTable({
    columns: warehouseColumns,
    data: warehouses ?? [],
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className='p-2'>
      <div className='flex justify-between p-2'>
        <h1 className='text-2xl'>Warehouse</h1>
        <div>
          <Search />
        </div>
      </div>
      <div className='bg-white p-2 rounded-2xl'>
        <DataTable table={warehouseTable} columns={warehouseColumns} />
      </div>
    </div>
  );
};

export default Page;
