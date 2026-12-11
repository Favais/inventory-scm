import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Supplier } from '@/types/supplier.types';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, Pencil, UserRoundX } from 'lucide-react';

export const supplierColumns = ({
  onView,
  onEdit,
  onDeactivate,
  canEdit,
  canDeactivate,
}: {
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDeactivate: (supplier: Supplier) => void;
  canEdit: boolean;
  canDeactivate: boolean;
}): ColumnDef<Supplier>[] => [
  {
    accessorKey: 'name',
    header: 'Supplier',
    cell: ({ row }) => (
      <div>
        <p className='font-medium'>{row.original.name}</p>
        <p className='text-xs text-muted-foreground'>{row.original.code}</p>
      </div>
    ),
  },
  {
    id: 'contact',
    header: 'Primary contact',
    cell: ({ row }) => (
      <div>
        <p>{row.original.contactPerson || 'Not provided'}</p>
        <p className='text-xs text-muted-foreground'>
          {row.original.email || row.original.phone || 'No contact details'}
        </p>
      </div>
    ),
  },
  {
    id: 'purchaseOrders',
    header: 'Purchase orders',
    accessorFn: (row) => row._count?.purchaseOrders ?? 0,
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: ({ row }) => (
      <Badge
        variant='outline'
        className={
          row.original.isActive
            ? 'border-green-200 bg-green-50 text-green-700'
            : 'border-slate-200 bg-slate-50 text-slate-600'
        }
      >
        {row.original.isActive ? 'Active' : 'Inactive'}
      </Badge>
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => (
      <div className='flex items-center gap-1'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          aria-label={`View ${row.original.name}`}
          onClick={() => onView(row.original)}
        >
          <Eye />
        </Button>
        {canEdit && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            aria-label={`Edit ${row.original.name}`}
            onClick={() => onEdit(row.original)}
          >
            <Pencil />
          </Button>
        )}
        {canDeactivate && row.original.isActive && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            aria-label={`Deactivate ${row.original.name}`}
            onClick={() => onDeactivate(row.original)}
          >
            <UserRoundX />
          </Button>
        )}
      </div>
    ),
  },
];
