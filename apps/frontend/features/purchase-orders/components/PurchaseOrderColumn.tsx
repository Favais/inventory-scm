import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { nairaFormatCurrency } from '@/lib/utils/formatCurrency';
import { PurchaseOrder } from '@/types/purchase-order.types';
import { ColumnDef } from '@tanstack/react-table';

const statusStyles: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  RECEIVED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export const purchaseOrderColumns = (
  onOpen: (purchaseOrder: PurchaseOrder) => void,
): ColumnDef<PurchaseOrder>[] => [
  {
    accessorKey: 'poNumber',
    header: 'PO Number',
    cell: ({ row }) => (
      <span className='font-medium'>{row.original.poNumber}</span>
    ),
  },
  {
    id: 'supplier',
    header: 'Supplier',
    accessorFn: (row) => row.supplier.name,
  },
  {
    id: 'warehouse',
    header: 'Warehouse',
    accessorFn: (row) => row.warehouse.name,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant='outline' className={statusStyles[row.original.status]}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: 'items',
    header: 'Lines',
    accessorFn: (row) => row.items.length,
  },
  {
    accessorKey: 'totalAmount',
    header: 'Total',
    cell: ({ row }) => nairaFormatCurrency(Number(row.original.totalAmount)),
  },
  {
    accessorKey: 'orderDate',
    header: 'Order date',
    cell: ({ row }) => new Date(row.original.orderDate).toLocaleDateString(),
  },
  {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <Button
        type='button'
        variant='outline'
        size='sm'
        onClick={() => onOpen(row.original)}
      >
        Open
      </Button>
    ),
  },
];
