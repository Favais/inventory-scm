import React from 'react';
import Filters from './Filters';
import Kpis from './Kpis';
import { ReportProps } from '@/app/(app)/reports-analytics/page';
import { useReport } from '../hooks/useReports';
import LineChartReport from './LineChartReport';
import TableReport from './TableReport';
import { date } from 'zod';

const StockMovementReport = ({
  searchParams,
  updateParam,
  warehouses,
  categories,
  query,
}: ReportProps & { query: string }) => {
  const { data: report, isLoading, error } = useReport('stock-movement', query);
  console.log(report?.data);

  const kpis = [
    {
      label: 'Transactions',
      value: report?.kpis?.totalTransactions ?? 0,
    },
    {
      label: 'Units Received',
      value: report?.kpis?.unitsReceived ?? 0,
    },
    {
      label: 'Units Issued',
      value: report?.kpis?.unitsIssued ?? 0,
    },
    {
      label: 'Adjustment Units',
      value: report?.kpis?.adjustmentUnits ?? 0,
    },
  ];

  const tableColumns = [
    'Date',
    'Type',
    'Reference',
    'Source',
    'Destination',
    'Quantity',
  ];

  const trend = report?.trend ?? [];
  const tableData = report?.data?.map((row) => ({
    id: row.id,
    date: new Date(row.createdAt).toLocaleDateString(),
    type: row.transactionType,
    reference: row.referenceNumber,
    source: row.sourceWarehouse ?? 'N/A',
    destination: row.destinationWarehouse ?? 'N/A',
    quantity: row.quantity,
  }));
  return (
    <div className='flex flex-col gap-3'>
      <Filters
        searchParams={searchParams}
        updateParam={updateParam}
        warehouses={warehouses}
        categories={categories}
      />
      <Kpis kpis={kpis} />
      <LineChartReport trend={trend} />
      <TableReport
        columns={tableColumns}
        tableData={tableData}
        isLoading={isLoading}
      />
    </div>
  );
};

export default StockMovementReport;
