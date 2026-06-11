import { ColumnDef } from '@tanstack/react-table';
import { Inventory } from '@/types/inventory.types';

export const inventoryColumns: ColumnDef<Inventory>[] = [
  {
    accessorKey: 'product.name',
    header: 'Product',
  },
  {
    accessorKey: 'warehouse.name',
    header: 'Warehouse',
  },
  {
    accessorKey: 'quantityOnHand',
    header: 'On Hand',
  },
  {
    accessorKey: 'quantityReserved',
    header: 'Reserved',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;

      return (
        <span
          className={`rounded px-2 py-1 text-xs font-medium ${
            status === 'IN_STOCK'
              ? 'bg-green-100 text-green-700'
              : status === 'LOW_STOCK'
                ? 'bg-yellow-100 text-yellow-700'
                : status === 'OUT_OF_STOCK'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700'
          }`}
        >
          {status.replaceAll('_', ' ')}
        </span>
      );
    },
  },
  {
    accessorKey: 'binLocation',
    header: 'Bin Location',
  },
  {
    accessorFn: (row) => row.product.unitPrice,
    id: 'unitPrice',
    header: 'Unit Price',
    cell: ({ getValue }) => `₦${Number(getValue()).toLocaleString()}`,
  },
  {
    accessorKey: 'updatedAt',
    header: 'Updated',
    cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString(),
  },
];
