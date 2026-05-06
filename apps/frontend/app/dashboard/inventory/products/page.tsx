'use client';
import AddProduct from '@/components/dashboard/products/AddProduct';
import Search from '@/components/dashboard/Search';
import { Productscolumns, Product } from '@/components/tables/columns';
import DataTable from '@/components/tables/DataTable';
import Filter from '@/components/tables/Filter';
import { useProductFilters } from '@/hooks/useProductFilters';
import useProducts from '@/hooks/useProducts';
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

// export const products: Product[] = [
//   {
//     id: 'book_001',
//     name: 'Atomic Habits',
//     sku: 'BK-001',
//     category: 'Self-Help',
//     stock: 30,
//     price: 9500,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794',
//   },
//   {
//     id: 'book_002',
//     name: 'Rich Dad Poor Dad',
//     sku: 'BK-002',
//     category: 'Finance',
//     stock: 18,
//     price: 8000,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93',
//   },
//   {
//     id: 'book_003',
//     name: 'The Alchemist',
//     sku: 'BK-003',
//     category: 'Fiction',
//     stock: 12,
//     price: 6500,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f',
//   },
//   {
//     id: 'book_004',
//     name: 'Introduction to Algorithms',
//     sku: 'BK-004',
//     category: 'Education',
//     stock: 5,
//     price: 45000,
//     status: 'active',
//   },
//   {
//     id: 'book_005',
//     name: 'Clean Code',
//     sku: 'BK-005',
//     category: 'Programming',
//     stock: 7,
//     price: 32000,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1517433456452-f9633a875f6f',
//   },
//   {
//     id: 'book_006',
//     name: 'Think and Grow Rich',
//     sku: 'BK-006',
//     category: 'Self-Help',
//     stock: 0,
//     price: 7000,
//     status: 'inactive',
//   },
//   {
//     id: 'book_007',
//     name: 'Harry Potter and the Sorcerer’s Stone',
//     sku: 'BK-007',
//     category: 'Fantasy',
//     stock: 20,
//     price: 12000,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1606112219348-204d7d8b94ee',
//   },
//   {
//     id: 'book_008',
//     name: 'The Lean Startup',
//     sku: 'BK-008',
//     category: 'Business',
//     stock: 10,
//     price: 15000,
//     status: 'active',
//   },
//   {
//     id: 'book_009',
//     name: 'The Psychology of Money',
//     sku: 'BK-009',
//     category: 'Finance',
//     stock: 25,
//     price: 11000,
//     status: 'active',
//   },
//   {
//     id: 'book_010',
//     name: 'Deep Work',
//     sku: 'BK-010',
//     category: 'Productivity',
//     stock: 6,
//     price: 13000,
//     status: 'active',
//     image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d',
//   },
//   {
//     id: 'book_011',
//     name: 'Zero to One',
//     sku: 'BK-011',
//     category: 'Business',
//     stock: 9,
//     price: 14000,
//     status: 'active',
//   },
//   {
//     id: 'book_012',
//     name: 'Data Structures and Algorithms in JS',
//     sku: 'BK-012',
//     category: 'Programming',
//     stock: 3,
//     price: 28000,
//     status: 'inactive',
//   },
// ];

const productFilters = [
  {
    id: 'category',
    label: 'Category',
    type: 'select',
    options: [
      'All',
      'Self-Help',
      'Finance',
      'Fiction',
      'Non-Fiction',
      'Politics & Government',
      'Education',
      'Programming',
      'Fantasy',
      'Business',
      'Productivity',
    ],
  },
  {
    id: 'unitPrice',
    label: 'Price',
    type: 'numberRange',
  },
  {
    id: 'stock',
    label: 'Stock Status',
    type: 'select',
    options: ['All', 'In Stock', 'Low Stock', 'Out of Stock'],
  },
  {
    id: 'isActive',
    label: 'Active Status',
    type: 'switch',
  },
];
const Products = () => {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const searchParams = useSearchParams();
  const { search, setSearch, updateFilters, filters } = useProductFilters();
  const [globalFilter, setGlobalFilter] = useState('');
  const { data, isLoading, isError } = useProducts(searchParams.toString());
  const products = useMemo(() => data?.products ?? [], [data]);
  const columns = useMemo(() => {
    return Productscolumns;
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
    <div className='h-full p-2 '>
      <div className='flex justify-between items-center p-2'>
        <h1 className='text-2xl'>Products</h1>
        <div className='flex gap-2'>
          <Search
            placeholder='Search products'
            search={search}
            setSearch={setSearch}
          />
          <Filter table={productTable} filtersSetup={productFilters} />
          <AddProduct />
        </div>
      </div>
      <div className='bg-white p-2 rounded-2xl flex-1'>
        <DataTable
          table={productTable}
          columns={columns}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default Products;
