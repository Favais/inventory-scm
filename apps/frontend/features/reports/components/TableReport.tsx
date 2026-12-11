import { useRouter } from 'next/navigation';
import React from 'react';

const TableReport = ({
  columns,
  tableData,
  isLoading,
}: {
  columns: string[];
  tableData: any[];
  isLoading: boolean;
}) => {
  const router = useRouter();

  return (
    <div className='overflow-x-auto'>
      <table className='w-full text-sm'>
        <thead className='border-b bg-gray-50 text-left '>
          <tr>
            {columns.map((column) => (
              <th key={column} className='px-3 py-3'>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData?.map((row) => (
            <tr
              key={row.id}
              className='cursor-pointer border-b hover:bg-gray-50'
              onClick={() => {
                router.push(
                  `/inventory?search=${row.sku ?? row.productName ?? ''}`,
                );
              }}
            >
              {columns.map((column) => (
                <td key={column} className='px-3 py-2'>
                  {row[column.toLowerCase().replace(/\s+/g, '')] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableReport;
