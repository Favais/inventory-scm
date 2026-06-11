import DataTable from '@/components/tables/DataTable';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { inventoryColumns } from './InventoryColumn';
import { useInventory } from '../hooks/useInventory';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

const InventoryTable = () => {
  const searchParams = useSearchParams();
  const { data: inventoryData, isLoading } = useInventory(
    searchParams.toString(),
  );

  const columns = useMemo(() => inventoryColumns, []);
  const data = useMemo(() => inventoryData?.inventory || [], [inventoryData]);

  const inventoryTable = useReactTable({
    columns,
    data: data,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  return (
    <div className=' bg-white p-2 rounded-2xl min-h-0 min-w-0 overflow-hidden mt-4'>
      <div className='overflow-x-auto'>
        <DataTable
          table={inventoryTable}
          columns={columns}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default InventoryTable;
