import { ColumnDef } from '@tanstack/react-table';
import { Button } from '../ui/button';
import { ArrowUpDown } from 'lucide-react';
import { Badge } from '../ui/badge';

export type RecentActivity = {
  date: string;
  productName: string;
  category: string;
  quantity: number;
  amount?: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
};

const statusVariantMap: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  Pending: 'outline',
  Completed: 'default',
  Failed: 'destructive',
  Cancelled: 'destructive',
};

const dateRangeFilterFn = (row, columnId, value) => {
  if (!value?.from) return true;

  const rowDate = new Date(row.getValue(columnId));
  const from = new Date(value.from);
  const to = new Date(value.to ?? value.from);

  return rowDate >= from && rowDate <= to;
};

export const RecentActivityColumn: ColumnDef<RecentActivity>[] = [
  {
    accessorKey: 'orderId',
    header: 'Order ID',
  },
  {
    accessorKey: 'date',
    header: ({ column }) => {
      return (
        <Button
          variant='ghost'
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Date <ArrowUpDown />
        </Button>
      );
    },
    meta: {
      label: 'date',
      filterType: 'range',
    },
    filterFn: dateRangeFilterFn,
  },
  {
    accessorKey: 'customerName',
    header: ({ column }) => {
      return (
        <Button
          variant='ghost'
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Customer Name
          <ArrowUpDown />
        </Button>
      );
    },
    meta: {
      label: 'Customer Name',
      filterType: 'text',
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'warehouse',
    header: 'Warehouse',
    meta: {
      label: 'Warehouse',
      filterType: 'select',
    },
    filterFn: 'equalsString',
  },
  {
    accessorKey: 'quantity',
    header: 'Qty',
    meta: {
      label: 'Quantity',
      filterType: 'select',
    },
    filterFn: 'equals',
  },
  {
    accessorKey: 'totalAmount',
    header: 'Total Amount',
    cell: ({ row }) => {
      const value = row.getValue('totalAmount') as number | undefined;
      return value ? `₦${value.toLocaleString()}` : '-';
    },
    meta: {
      label: 'Amount',
      filterType: 'range',
    },
    filterFn: 'inNumberRange',
  },
  {
    accessorKey: 'paymentStatus',
    header: 'Payment Status',
    cell: ({ row }) => {
      const status = row.getValue<string>('paymentStatus');
      return <Badge variant={statusVariantMap[status]}>{status}</Badge>;
    },
  },
  {
    accessorKey: 'orderStatus',
    header: 'Order Status',
    cell: ({ row }) => {
      const status = row.getValue<string>('orderStatus');
      return <Badge variant={statusVariantMap[status]}>{status}</Badge>;
    },
    meta: {
      label: 'Status',
      filterType: 'select',
    },
    filterFn: 'equalsString',
  },
];
