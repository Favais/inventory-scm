import { StockTransaction } from '@/types/transaction.types';
import { ColumnDef } from '@tanstack/react-table';

export const transactionColumns: ColumnDef<StockTransaction>[] = [
  {
    accessorKey: 'referenceNumber',
    header: 'Reference',
  },
  {
    accessorKey: 'transactionType',
    header: 'Type',
    cell: ({ row }) => row.original.transactionType.replaceAll('_', ' '),
  },
  {
    id: 'sourceWarehouse',
    header: 'Source Warehouse',
    cell: ({ row }) =>
      row.original.sourceWarehouse?.name ??
      row.original.sourceWarehouseId ??
      '—',
  },
  {
    id: 'destinationWarehouse',
    header: 'Destination Warehouse',
    cell: ({ row }) => row.original.destinationWarehouse?.name ?? '—',
  },
  {
    id: 'items',
    header: 'Items',
    cell: ({ row }) =>
      row.original.stockTransactionItems
        .map(({ product, quantity }) => `${product.name} × ${quantity}`)
        .join(', '),
  },
  {
    accessorKey: 'performedBy',
    header: 'Performed By',
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleString(),
  },
];
