import { ColumnDef } from '@tanstack/react-table';
import { Button } from '../ui/button';
import { ArrowUpDown, Eye, Package, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export type RecentActivity = {
  date: string;
  productName: string;
  category: string;
  quantity: number;
  amount?: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
};

export type Product = {
  id: string;
  image?: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
  status: 'active' | 'inactive';
};

const CATEGORY_COLORS = [
  'bg-[#15475A]/10 text-[#15475A]', // primary teal
  'bg-[#F4AC45]/15 text-[#F4AC45]', // accent
  'bg-[#75485E]/15 text-[#75485E]', // mauve
  'bg-[#808F85]/15 text-[#808F85]', // olive
];

function getCategoryColor(category: string) {
  let hash = 0;

  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % CATEGORY_COLORS.length;

  return CATEGORY_COLORS[index];
}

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

export const Productscolumns: ColumnDef<Product>[] = [
  {
    accessorKey: 'image',
    header: 'Image',
    cell: ({ row }) => {
      const image = row.getValue('image') as string | undefined;

      return image ? (
        <Image
          src={image}
          alt='Product'
          width={40}
          height={40}
          className='rounded-md object-cover'
        />
      ) : (
        <div className='w-10 h-10 flex items-center justify-center bg-muted rounded-md'>
          <Package className='w-5 h-5 text-muted-foreground' />
        </div>
      );
    },
  },

  {
    accessorKey: 'name',
    header: 'Product',
    cell: ({ row }) => {
      const name = row.getValue('name') as string;
      return (
        <span className='font-medium whitespace-break-spaces'>{name}</span>
      );
    },
  },

  {
    accessorKey: 'sku',
    header: 'SKU',
    cell: ({ row }) => (
      <span className='text-muted-foreground text-sm'>
        {row.getValue('sku')}
      </span>
    ),
  },

  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) => {
      const category = row.getValue('category') as string;
      return (
        <Badge className={getCategoryColor(category)}>{category.name}</Badge>
      );
    },
    filterFn: 'equalsString',
  },

  {
    accessorKey: 'stock',
    header: 'Stock',
    cell: ({ row }) => {
      const stock = row.getValue('stock') as number;

      return (
        <span
          className={cn(
            'font-medium',
            stock <= 5 && 'text-red-500',
            stock > 5 && 'text-foreground',
          )}
        >
          {stock}
        </span>
      );
    },
  },

  {
    accessorKey: 'unitPrice',
    header: 'Price',
    cell: ({ row }) => {
      const price = row.getValue('unitPrice') as number;

      return <span>₦{price.toLocaleString()}</span>;
    },
    filterFn: 'inNumberRange',
  },

  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('isActive') as boolean;

      return (
        <Badge variant={status ? 'default' : 'secondary'}>
          {status ? 'Active' : 'Inactive'}
        </Badge>
      );
    },
    filterFn: 'equalsString',
  },

  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const product = row.original;

      return (
        <div className='flex items-center gap-2'>
          <Button size='icon' variant='ghost'>
            <Eye className='w-4 h-4' />
          </Button>
          <Button size='icon' variant='ghost'>
            <Pencil className='w-4 h-4' />
          </Button>
          <Button size='icon' variant='ghost'>
            <Trash2 className='w-4 h-4 text-red-500' />
          </Button>
        </div>
      );
    },
  },
];
