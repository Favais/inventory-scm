import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';

const TableReport = ({
  columns,
  tableData,
  isLoading,
}: {
  columns: { label: string; key: string }[];
  tableData: any[];
  isLoading: boolean;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reportType = searchParams.get('report');

  return (
    <div className='overflow-x-auto'>
      <table className='w-full text-sm bg-white'>
        <thead className='border-b bg-gray-50 text-left '>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className='px-3 py-3'>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData?.map((row, index) => (
            <tr
              key={index}
              className='cursor-pointer border-b hover:bg-gray-50'
              onClick={() => {
                if (reportType === 'stock-movement') {
                  router.push(
                    `/transactions?reference=${row.referenceNumber ?? ''}`,
                  );
                } else {
                  router.push(
                    `/inventory?search=${row.sku ?? row.productName ?? ''}`,
                  );
                }
              }}
            >
              {columns.map((column) => (
                <td key={column.key} className='px-3 py-2'>
                  {row[column.key] ?? ''}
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
