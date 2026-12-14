import React from 'react';
import Filters from './Filters';
import Kpis from './Kpis';
import { ReportType, useReport } from '../hooks/useReports';
import BarChartReport from './BarChartReport';
import TableReport from './TableReport';
import { Badge } from '@/components/ui/badge';
import CategoryDistribution from '@/components/dashboard/CategoryDistribution';
import { ReportProps, ReportRow } from '@/types/report.types';
import { nairaFormatCurrency } from '@/lib/utils/formatCurrency';

const InventoryValuationReport = ({
  searchParams,
  updateParam,
  warehouses,
  categories,
  query,
}: ReportProps & { query: string }) => {
  const {
    data: report,
    isLoading,
    error,
  } = useReport('inventory-valuation' as ReportType, query);

  const kpis = [
    {
      label: 'Total Inventory Value',
      value: nairaFormatCurrency(report?.kpis?.totalValue ?? 0),
    },
    {
      label: 'Inventory Items',
      value: report?.kpis?.inventoryItems ?? 0,
    },
    {
      label: 'Low Stock Items',
      value: report?.kpis?.lowStockCount ?? 0,
    },
    {
      label: 'Out of Stock Items',
      value: report?.kpis?.outOfStockCount ?? 0,
    },
  ];
  const data: ReportRow[] = report?.data ?? [];
  const chartData = data.map((row) => ({
    name: row.sku ?? '',
    value: row.value ?? 0,
  }));

  const tableColumns = [
    { label: 'Product', key: 'product' },
    { label: 'Category', key: 'category' },
    { label: 'Warehouse', key: 'warehouse' },
    { label: 'Quantity', key: 'quantity' },
    { label: 'Unit Price', key: 'unitPrice' },
    { label: 'Value', key: 'value' },
    { label: 'Status', key: 'status' },
  ];

  const tableData = data.map((row) => ({
    sku: row.sku ?? '',
    product: row.productName ?? '',
    category: row.category ?? '',
    warehouse: row.warehouse ?? '',
    quantity: row.quantityOnHand ?? 0,
    unitPrice: row.unitPrice ?? 0,
    value: row.value ?? 0,
    status: (
      <Badge variant={row.status == 'IN_STOCK' ? 'default' : 'destructive'}>
        {row.status}
      </Badge>
    ),
  }));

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
      <div className='grid grid-cols-2 gap-3'>
        <BarChartReport chartData={chartData} />
        <CategoryDistribution />
      </div>
      <TableReport
        columns={tableColumns}
        tableData={tableData}
        isLoading={isLoading}
      />
    </div>
  );
};

export default InventoryValuationReport;
