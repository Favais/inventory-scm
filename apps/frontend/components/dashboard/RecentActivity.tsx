"use client";
import React, { useMemo, useState } from "react";
import DataTable from "../tables/DataTable";
import type { RecentActivity } from "../tables/columns";
import { RecentActivityColumn } from "../tables/columns";
import {
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import Filter from "../tables/Filter";
import Search from "./Search";
import { DatePickerWithRange } from "./DateRange";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

const RecentActivity = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const orderFilters = [
    {
      id: "orderStatus",
      label: "Order Status",
      type: "select",
      options: ["All", "Pending", "Processing", "Completed", "Cancelled"],
    },
    {
      id: "paymentStatus",
      label: "Payment Status",
      type: "select",
      options: ["All", "Paid", "Pending", "Partial"],
    },
    {
      id: "date",
      label: "Date",
      type: "date",
    },
    {
      id: "totalAmount",
      label: "Total Amount",
      type: "numberRange",
    },
  ];
  const data: RecentActivity[] = useMemo(
    () => [
      {
        orderId: "ORD-1001",
        date: "2026-04-21",
        customerName: "Bright Books Ltd",
        warehouse: "Benin Main Warehouse",
        quantity: 3,
        totalAmount: 7500,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
      {
        orderId: "ORD-1002",
        date: "2026-04-21",
        customerName: "Knowledge Hub Store",
        warehouse: "Benin Main Warehouse",
        quantity: 2,
        totalAmount: 6000,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
      {
        orderId: "ORD-1003",
        date: "2026-04-20",
        customerName: "City Scholars Bookshop",
        warehouse: "Lagos Central Warehouse",
        quantity: 5,
        totalAmount: 25000,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
      {
        orderId: "ORD-1004",
        date: "2026-04-20",
        customerName: "Future Leaders Academy",
        warehouse: "Abuja Distribution Center",
        quantity: 10,
        totalAmount: 15000,
        paymentStatus: "Pending",
        orderStatus: "Pending",
      },
      {
        orderId: "ORD-1005",
        date: "2026-04-19",
        customerName: "Growth Mindset Stores",
        warehouse: "Benin Main Warehouse",
        quantity: 4,
        totalAmount: 12000,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
      {
        orderId: "ORD-1006",
        date: "2026-04-19",
        customerName: "Literary World Ltd",
        warehouse: "Lagos Central Warehouse",
        quantity: 2,
        totalAmount: 5000,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
      {
        orderId: "ORD-1007",
        date: "2026-04-18",
        customerName: "Divine Grace School",
        warehouse: "Abuja Distribution Center",
        quantity: 6,
        totalAmount: 9000,
        paymentStatus: "Pending",
        orderStatus: "Cancelled",
      },
      {
        orderId: "ORD-1008",
        date: "2026-04-18",
        customerName: "Faith Bookshop",
        warehouse: "Benin Main Warehouse",
        quantity: 3,
        totalAmount: 10500,
        paymentStatus: "Paid",
        orderStatus: "Completed",
      },
    ],
    [],
  );
  const columns = useMemo(() => RecentActivityColumn, []);

  const dateRangeFilterFn = (row, columnId, value) => {
    if (!value?.from) return true;

    const rowDate = new Date(row.getValue(columnId));
    const from = new Date(value.from);
    const to = new Date(value.to ?? value.from);

    return rowDate >= from && rowDate <= to;
  };

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    filterFns: {
      dateRange: dateRangeFilterFn,
    },
    state: {
      sorting,
      globalFilter,
    },
  });
  return (
    <div className="bg-white rounded-lg shadow">
      <div className="flex justify-between items-center rounded-t-lg p-2">
        <h2 className="p-2">Recent Activities</h2>
        {/* <div className=''>
          <Tabs defaultValue='purchase' className=''>
            <TabsList className='w-full'>
              <TabsTrigger value='purchase'>Purchase Order</TabsTrigger>
              <TabsTrigger value='supply'>Supply Order</TabsTrigger>
              <TabsTrigger value='stock'>Stock Transfer</TabsTrigger>
            </TabsList>
          </Tabs>
        </div> */}
        <div className="flex">
          <Search
            SearchValue={globalFilter}
            onSearchChange={setGlobalFilter}
            placeholder={"Search by Order ID, Customer Name etc"}
          />
          {/* <Filter table={table} filters={orderFilters} /> */}
        </div>
      </div>
      <DataTable columns={RecentActivityColumn} table={table} />
    </div>
  );
};

export default RecentActivity;
