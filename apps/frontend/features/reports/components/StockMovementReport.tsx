import React from 'react';
import Filters from './Filters';
import Kpis from './Kpis';
import { useReport } from '../hooks/useReports';
import LineChartReport from './LineChartReport';
import TableReport from './TableReport';
import SpinLoader from '@/components/SpinLoader';
import StockMvChart from '@/components/dashboard/StockMvChart';
import { ReportProps } from '@/types/report.types';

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
    { label: 'Date', key: 'date' },
    { label: 'Type', key: 'type' },
    { label: 'Reference', key: 'reference' },
    { label: 'Source', key: 'source' },
    { label: 'Destination', key: 'destination' },
    { label: 'Quantity', key: 'quantity' },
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

  if (isLoading) {
    return (
      <div className='flex h-full w-full items-center justify-center'>
        <SpinLoader />
      </div>
    );
  }
  return (
    <div className='flex flex-col gap-3'>
      <Filters
        searchParams={searchParams}
        updateParam={updateParam}
        warehouses={warehouses}
        categories={categories}
        query={query}
      />
      <Kpis kpis={kpis} />
      <div className='grid grid-cols-[2fr_1fr] gap-3'>
        <LineChartReport trend={trend} />
        <StockMvChart />
      </div>
      <TableReport
        columns={tableColumns}
        tableData={tableData}
        isLoading={isLoading}
      />
    </div>
  );
};

export default StockMovementReport;
