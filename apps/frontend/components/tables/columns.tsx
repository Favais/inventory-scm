import { ColumnDef } from '@tanstack/react-table';

export type RecentActivity = {
  date: string;
  productName: string;
  category: string;
  quantity: number;
  amount?: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
};

export const RecentActivityColumn: ColumnDef<RecentActivity>[] = [
  {
    accessorKey: 'date',
    header: 'Date',
  },
  {
    accessorKey: 'productName',
    header: 'Product',
  },
  {
    accessorKey: 'category',
    header: 'Category',
  },
  {
    accessorKey: 'quantity',
    header: 'Qty',
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => {
      const value = row.getValue('amount') as number | undefined;
      return value ? `₦${value.toLocaleString()}` : '-';
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
  },
];
