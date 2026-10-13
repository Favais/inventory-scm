import { Warehouse } from '@/types/warehouse.types';
import { ColumnDef } from '@tanstack/react-table';

export const warehouseColumns: ColumnDef<Warehouse>[] = [
  {
    accessorKey: 'name',
    header: 'Warehouse Name',
  },
  {
    accessorKey: 'location',
    header: 'Location',
    cell: ({ row }) => {
      const { address, city, state, country } = row.original;
      return `${address}, ${city}, ${state}, ${country}`;
    },
  },
  {
    accessorKey: 'capacity',
    header: 'Capacity',
  },
  {
    accessorKey: 'manager',
    header: 'Manager',
    cell: ({ row }) => {
      const manager = row.original.manager;
      return `${manager.firstName} ${manager.lastName}`;
    },
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: ({ row }) => {
      const isActive = row.original.isActive;
      return (
        <span
          className={`rounded px-2 py-1 text-xs font-medium ${
            isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isActive ? 'Active' : 'Inactive'}
        </span>
      );
    },
  },
];
