import {
  ColumnDef,
  flexRender,
  Table as TanStackTable,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Button } from '../ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  table: TanStackTable<TData>;
  isLoading?: boolean;
  page?: number;
  onPageChange?: (page: number) => void;
  hasNextPage?: boolean;
}

const DataTable = <TData, TValue>({
  columns,
  table,
  isLoading,
  page,
  onPageChange,
  hasNextPage = true,
}: DataTableProps<TData, TValue>) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = page ?? Number(searchParams.get('page') || 1);

  const changePage = (nextPage: number) => {
    if (onPageChange) {
      onPageChange(nextPage);
    } else {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', String(nextPage));
      router.replace(`${pathname}?${params.toString()}`);
    }
  };

  return (
    <div className='flex flex-col rounded-md h-full min-h-0 min-w-0 overflow-hidden'>
      <div className='flex-1 min-h-0 overflow-auto'>
        <Table className='h-full min-h-0 min-w-0'>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className='sticky top-0 z-10 bg-background'
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className='p-2'>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i}>
                  {columns.map((_, j) => (
                    <td key={j} className='py-4 px-4'>
                      <Skeleton className='h-4 w-full' />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className='py-4 px-4 max-w- truncate'
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex rounded-md border-t items-center justify-end space-x-2 py-1'>
        <Button
          variant='outline'
          size='xs'
          onClick={() => changePage(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          Previous
        </Button>
        <Button
          variant='outline'
          size='xs'
          onClick={() => changePage(currentPage + 1)}
          disabled={!hasNextPage}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default DataTable;
