"use client";
import AddProduct from "@/components/dashboard/products/AddProduct";
import Search from "@/components/dashboard/Search";
import { Productscolumns, Product } from "@/components/tables/columns";
import DataTable from "@/components/tables/DataTable";
import Filter from "@/components/tables/Filter";
import { useProductFilters } from "@/hooks/useProductFilters";
import useProducts from "@/hooks/useProducts";
import buildSearchParams from "@/lib/utils/buildSearchParams";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useSearchParams } from "next/navigation";
import React, { useMemo, useState } from "react";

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
    id: "categoryId",
    label: "Category",
    type: "select",
    options: [
      {
        label: "Business & Finance",
        value: "0857b0bb-7e2a-495f-832e-0d7d785f018a",
      },
      {
        label: "Self-Help & Personal Development",
        value: "0c8c1ebc-2fc1-4082-bb4a-90ef30bcbdbd",
      },
      {
        label: "Science & Technology",
        value: "24b89afe-fac1-4d84-bb92-9b008cb806b8",
      },
      {
        label: "Laptops",
        value: "3373e4a1-033c-47f3-b379-5e5f7fe88704",
      },
      {
        label: "Children & Kids",
        value: "3851bb4a-3355-4038-9a4c-30b6cfe61d78",
      },
      {
        label: "Non-Fiction",
        value: "41392a37-b633-49bb-917c-5d63688eab82",
      },
      {
        label: "Politics & Government",
        value: "62027733-7f9a-48b7-9482-d006d01d231f",
      },
      {
        label: "History",
        value: "a1c30625-1de8-4cdf-96cb-9ffbe1456fba",
      },
      {
        label: "Academic & Textbooks",
        value: "aee93029-c19a-43e3-bf95-f727b59f7979",
      },
      {
        label: "Religion & Spirituality",
        value: "b56b33e8-e805-45c4-8d2c-7260dcdb0b87",
      },
      {
        label: "Fiction",
        value: "ba73b52c-7a23-4447-8ffd-b713d4d5e683",
      },
      {
        label: "Comics & Graphic Novels",
        value: "ca8452fa-6c28-40ef-8a10-4362282efe95",
      },
      {
        label: "Stationery",
        value: "cae45284-5dfb-44af-88a8-cee7e5a8ea05",
      },
    ],
  },
  {
    id: "price",
    label: "Price",
    type: "numberRange",
    option: [0, 1000000],
  },
  // {
  //   id: 'stock',
  //   label: 'Stock Status',
  //   type: 'select',
  //   options: ['All', 'In Stock', 'Low Stock', 'Out of Stock'],
  // },
  {
    id: "isActive",
    label: "Active Status",
    type: "switch",
  },
];
const Products = () => {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const searchParams = useSearchParams();
  const { search, setSearch, updateFilters, filters } = useProductFilters();
  const [globalFilter, setGlobalFilter] = useState("");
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
    <div className="flex flex-col h-full min-h-0 p-2 ">
      <div className="flex justify-between items-center p-2">
        <h1 className="text-2xl">Products</h1>
        <div className="flex gap-2">
          <Search
            placeholder="Search products"
            search={search}
            setSearch={setSearch}
          />
          <Filter table={productTable} filtersSetup={productFilters} />
          <AddProduct />
        </div>
      </div>
      <div className="bg-white p-2 rounded-2xl min-h-0 overflow-hidden">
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
