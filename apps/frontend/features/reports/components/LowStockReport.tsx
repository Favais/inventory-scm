import Filters from './Filters';
import { useReport } from '../hooks/useReports';
import Kpis from './Kpis';
import TableReport from './TableReport';
import PieChartReport from './PieChartReport';
import SpinLoader from '@/components/SpinLoader';
import { ReportProps } from '@/types/report.types';

const LowStockReport = ({
  searchParams,
  updateParam,
  warehouses,
  categories,
  query,
}: ReportProps & { query: string }) => {
  const { data: report, isLoading, error } = useReport('low-stock', query);

  const kpis = [
    {
      label: 'Low Stock',
      value: report?.kpis?.lowStockCount ?? 0,
    },
    {
      label: 'Out of Stock',
      value: report?.kpis?.outOfStockCount ?? 0,
    },
    {
      label: 'Affected Items',
      value: report?.kpis?.affectedItemCount ?? 0,
    },
    {
      label: 'Stockout Rate',
      value: report?.kpis?.stockoutRate?.toFixed(1) ?? 0,
    },
  ];

  const tableColumns = [
    { label: 'SKU', key: 'sku' },
    { label: 'Product', key: 'product' },
    { label: 'Category', key: 'category' },
    { label: 'Warehouse', key: 'warehouse' },
    { label: 'Quantity', key: 'quantity' },
    { label: 'Reorder Point', key: 'reorderPoint' },
    { label: 'Status', key: 'status' },
  ];

  const tableData = report?.data?.map((row) => ({
    id: row.id,
    sku: row.sku,
    product: row.productName,
    category: row.category,
    warehouse: row.warehouse,
    quantity: row.quantityOnHand,
    reorderPoint: row.reorderPoint,
    status: row.status,
  }));

  const breakdown = report?.breakdown ?? [];
  console.log(tableData);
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
      <PieChartReport breakdown={breakdown} />
      <TableReport
        columns={tableColumns}
        tableData={tableData}
        isLoading={isLoading}
      />
    </div>
  );
};

export default LowStockReport;
