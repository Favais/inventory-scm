'use client';
import AddProduct from '@/features/products/components/AddProduct';
import Search from '@/components/dashboard/Search';
import { ProductsColumns, Product } from '@/components/tables/columns';
import DataTable from '@/components/tables/DataTable';
import Filter from '@/components/tables/Filter';
import { useProductFilters } from '@/features/products/hooks/useProductFilters';
import useProducts from '@/features/products/hooks/useProducts';
import buildSearchParams from '@/lib/utils/buildSearchParams';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useSearchParams } from 'next/navigation';
import React, { useMemo, useState } from 'react';

const ProductsPage = () => {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const searchParams = useSearchParams();
  const { search, setSearch, updateFilters, filters } = useProductFilters();
  const [globalFilter, setGlobalFilter] = useState('');
  const { data, isLoading, isError } = useProducts(searchParams.toString());
  const products = useMemo(() => data?.products ?? [], [data]);
  const columns = useMemo(() => {
    return ProductsColumns;
  }, []);
  console.log(searchParams.toString());

  const productTable = useReactTable({
    columns,
    data: products,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    // getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    manualFiltering: true,
    state: {
      sorting,
      globalFilter,
    },
  });
  return (
    <div className='flex flex-col h-full min-h-0 p-2 '>
      <div className='flex justify-between items-center p-2'>
        <h1 className='text-2xl'>Products</h1>
        <div className='flex gap-2'>
          <Search
            placeholder='Search products'
            search={search}
            setSearch={setSearch}
          />
          {/* <Filter table={productTable} filtersSetup={productFilters} /> */}
          <AddProduct />
        </div>
      </div>
      <div className='bg-white p-2 rounded-2xl min-h-0 overflow-hidden'>
        <DataTable
          table={productTable}
          columns={columns}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default ProductsPage;
