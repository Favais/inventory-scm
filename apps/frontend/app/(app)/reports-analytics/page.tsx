'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';
import { Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import { useCategories } from '@/features/categories/hooks/useCategories';
import {
  downloadReport,
  ReportType,
  useReport,
} from '@/features/reports/hooks/useReports';
import Filters from '@/features/reports/components/Filters';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InventoryValuationReport from '@/features/reports/components/InventoryValuationReport';
import StockMovementReport from '@/features/reports/components/StockMovementReport';
import LowStockReport from '@/features/reports/components/LowStockReport';

const colors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'];

interface FilterOption {
  id: string;
  name: string;
}

export interface ReportProps {
  searchParams: { get: (name: string) => string | null };
  warehouses?: FilterOption[];
  categories?: FilterOption[];
  updateParam: (name: string, value: string) => void;
}
export interface ReportRow {
  id: string;
  sku?: string;
  productName?: string;
  category?: string;
  warehouse?: string;
  quantityOnHand?: number;
  unitPrice?: number;
  value?: number;
  status?: string;
  reorderPoint?: number;
  createdAt?: string;
  transactionType?: string;
  referenceNumber?: string;
  sourceWarehouse?: string;
  destinationWarehouse?: string;
  quantity?: number;
}

const ReportsAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState<ReportType>('inventory-valuation');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);
  const { data: warehouses } = useWarehouses();
  const { data: categories } = useCategories();

  const updateParam = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('report', activeTab as ReportType);
    if (value) params.set(name, value);
    else params.delete(name);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  const query = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('report');
    return params.toString();
  }, [searchParams]);

  const reportTabs: Array<{
    type: ReportType;
    label: string;
    component: React.ReactNode;
  }> = [
    {
      type: 'inventory-valuation',
      label: 'Inventory Valuation',
      component: (
        <InventoryValuationReport
          searchParams={searchParams}
          warehouses={warehouses}
          categories={categories}
          updateParam={updateParam}
          query={query}
        />
      ),
    },
    {
      type: 'stock-movement',
      label: 'Stock Movement',
      component: (
        <StockMovementReport
          searchParams={searchParams}
          warehouses={warehouses}
          categories={categories}
          updateParam={updateParam}
          query={query}
        />
      ),
    },
    {
      type: 'low-stock',
      label: 'Low Stock & Stockout',
      component: (
        <LowStockReport
          searchParams={searchParams}
          warehouses={warehouses}
          categories={categories}
          updateParam={updateParam}
          query={query}
        />
      ),
    },
  ];

  const { data, isLoading, error } = useReport(activeTab as ReportType, query);

  const changeReport = (nextType: ReportType) => {
    const params = new URLSearchParams(searchParams.toString());
    setActiveTab(nextType);
    params.set('report', nextType);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };

  const changePage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('report', activeTab as ReportType);
    params.set('page', String(nextPage));
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleExport = async (format: 'csv' | 'pdf') => {
    setExporting(format);
    try {
      await downloadReport(activeTab as ReportType, format, query);
    } finally {
      setExporting(null);
    }
  };

  const kpis = data?.kpis ?? {};
  const page = data?.page ?? Number(searchParams.get('page') || 1);
  const limit = data?.limit ?? 20;
  const total = data?.total ?? 0;

  const renderChart = () => {
    if (activeTab === 'stock-movement') {
      const trend = data?.trend ?? [];
      return (
        <div className='h-72 rounded-lg border bg-white p-4'>
          <h2 className='mb-3 font-semibold'>Stock Movement Trend</h2>
          {trend.length ? (
            <ResponsiveContainer width='100%' height='90%'>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='date' />
                <YAxis />
                <Tooltip />
                <Line type='monotone' dataKey='RECEIPT' stroke='#808F85' />
                <Line type='monotone' dataKey='ISSUE' stroke='#75485E' />
                <Line type='monotone' dataKey='ADJUSTMENT' stroke='#f59e0b' />
                <Line type='monotone' dataKey='TRANSFER' stroke='#F4AC45' />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className='grid h-[85%] place-items-center text-sm text-gray-500'>
              No movement data for this period
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'low-stock') {
      const breakdown = data?.breakdown ?? [];
      return (
        <div className='h-72 rounded-lg border bg-white p-4'>
          <h2 className='mb-3 font-semibold'>Stock Status Breakdown</h2>
          {breakdown.length && breakdown.some((item) => item.value > 0) ? (
            <ResponsiveContainer width='100%' height='90%'>
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey='value'
                  nameKey='name'
                  outerRadius={90}
                  label
                >
                  {breakdown.map((item, index) => (
                    <Cell key={item.name} fill={colors[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className='grid h-[85%] place-items-center text-sm text-gray-500'>
              No stock issues found
            </div>
          )}
        </div>
      );
    }

    const chartData = ((data?.data ?? []) as ReportRow[]).map((row) => ({
      name: row.sku,
      value: row.value,
    }));
    return (
      <div className='h-72 rounded-lg border bg-white p-4'>
        <h2 className='mb-3 font-semibold'>Inventory Value by Product</h2>
        {chartData.length ? (
          <ResponsiveContainer width='100%' height='90%'>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='name' />
              <YAxis />
              <Tooltip />
              <Bar dataKey='value' fill='#15475A' />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className='grid h-[85%] place-items-center text-sm text-gray-500'>
            No inventory valuation data
          </div>
        )}
      </div>
    );
  };

  const renderKpis = () => {
    const items =
      activeTab === 'inventory-valuation'
        ? [
            ['Total Inventory Value', kpis.totalValue ?? 0],
            ['Inventory Items', kpis.inventoryItems ?? 0],
            ['Low Stock Items', kpis.lowStockCount ?? 0],
            ['Out of Stock Items', kpis.outOfStockCount ?? 0],
          ]
        : activeTab === 'stock-movement'
          ? [
              ['Transactions', kpis.totalTransactions ?? 0],
              ['Units Received', kpis.unitsReceived ?? 0],
              ['Units Issued', kpis.unitsIssued ?? 0],
              ['Adjusted Units', kpis.adjustmentUnits ?? 0],
            ]
          : [
              ['Low Stock', kpis.lowStockCount ?? 0],
              ['Out of Stock', kpis.outOfStockCount ?? 0],
              ['Affected Items', kpis.affectedItemCount ?? 0],
              [
                'Stockout Rate',
                `${Number(kpis.stockoutRate ?? 0).toFixed(1)}%`,
              ],
            ];

    return (
      <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
        {items.map(([label, value]) => (
          <div key={String(label)} className='rounded-lg border bg-white p-4'>
            <p className='text-sm text-gray-500'>{label}</p>
            <p className='mt-2 text-2xl font-bold'>{value}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderTable = () => {
    if (!data?.data?.length) {
      return (
        <div className='p-10 text-center text-sm text-gray-500'>
          No report data found.
        </div>
      );
    }

    const headers =
      activeTab === 'inventory-valuation'
        ? [
            'SKU',
            'Product',
            'Category',
            'Warehouse',
            'Quantity',
            'Unit Price',
            'Value',
            'Status',
          ]
        : activeTab === 'stock-movement'
          ? ['Date', 'Type', 'Reference', 'Source', 'Destination', 'Quantity']
          : [
              'SKU',
              'Product',
              'Category',
              'Warehouse',
              'Quantity',
              'Reorder Point',
              'Status',
            ];

    return (
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead className='border-b bg-gray-50 text-left'>
            <tr>
              {headers.map((header) => (
                <th key={header} className='px-3 py-3'>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data.data as ReportRow[]).map((row) => (
              <tr
                key={row.id}
                className='cursor-pointer border-b hover:bg-gray-50'
                onClick={() => {
                  if (activeTab === 'stock-movement') {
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
                {activeTab === 'inventory-valuation' && (
                  <>
                    <td className='px-3 py-3'>{row.sku}</td>
                    <td className='px-3 py-3'>{row.productName}</td>
                    <td className='px-3 py-3'>{row.category}</td>
                    <td className='px-3 py-3'>{row.warehouse}</td>
                    <td className='px-3 py-3'>{row.quantityOnHand}</td>
                    <td className='px-3 py-3'>{row.unitPrice}</td>
                    <td className='px-3 py-3'>{row.value}</td>
                    <td className='px-3 py-3'>{row.status}</td>
                  </>
                )}
                {activeTab === 'stock-movement' && (
                  <>
                    <td className='px-3 py-3'>
                      {new Date(row.createdAt).toLocaleDateString()}
                    </td>
                    <td className='px-3 py-3'>{row.transactionType}</td>
                    <td className='px-3 py-3'>{row.referenceNumber ?? '-'}</td>
                    <td className='px-3 py-3'>{row.sourceWarehouse ?? '-'}</td>
                    <td className='px-3 py-3'>
                      {row.destinationWarehouse ?? '-'}
                    </td>
                    <td className='px-3 py-3'>{row.quantity}</td>
                  </>
                )}
                {activeTab === 'low-stock' && (
                  <>
                    <td className='px-3 py-3'>{row.sku}</td>
                    <td className='px-3 py-3'>{row.productName}</td>
                    <td className='px-3 py-3'>{row.category}</td>
                    <td className='px-3 py-3'>{row.warehouse}</td>
                    <td className='px-3 py-3'>{row.quantityOnHand}</td>
                    <td className='px-3 py-3'>{row.reorderPoint}</td>
                    <td className='px-3 py-3'>{row.status}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className='flex h-full flex-col gap-3 overflow-y-auto p-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-semibold'>Reports & Analytics</h1>
          <p className='text-sm text-gray-500'>
            Historical inventory and stock analysis
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            onClick={() => handleExport('csv')}
            disabled={exporting !== null}
          >
            <Download className='mr-2 h-4 w-4' />
            {exporting === 'csv' ? 'Exporting...' : 'CSV'}
          </Button>
          <Button
            variant='outline'
            onClick={() => handleExport('pdf')}
            disabled={exporting !== null}
          >
            <Download className='mr-2 h-4 w-4' />
            {exporting === 'pdf' ? 'Exporting...' : 'PDF'}
          </Button>
        </div>
      </div>

      <Tabs
        // value={activeTab}
        onValueChange={(value) => changeReport(value as ReportType)}
      >
        <TabsList variant='line'>
          {reportTabs.map((tab) => (
            <TabsTrigger key={tab.label} value={tab.type}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {reportTabs.map((tab) => (
          <TabsContent key={tab.label} value={tab.type}>
            {tab.component}
          </TabsContent>
        ))}
      </Tabs>
      {/* <div className='flex flex-wrap gap-2 border-b'>
        {reportTabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => changeReport(tab.type)}
            className={`border-b-2 px-3 py-2 text-sm ${type === tab.type ? 'border-blue-600 font-semibold text-blue-700' : 'border-transparent text-gray-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div> */}

      <div className='flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800'>
        <Sparkles className='h-4 w-4' />
        <span>
          <strong>AI summary:</strong> Coming soon. AI-generated report insights
          are not available yet.
        </span>
      </div>

      {error ? (
        <div className='rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700'>
          Unable to load this report.
        </div>
      ) : isLoading ? (
        <div className='grid h-48 place-items-center rounded-lg border bg-white text-sm text-gray-500'>
          Loading report...
        </div>
      ) : (
        <>
          {renderKpis()}
          <div className=''>{renderChart()}</div>
          <div className='min-h-52 rounded-lg border bg-white'>
            {renderTable()}
            <div className='flex justify-end gap-2 border-t p-3'>
              <Button
                variant='outline'
                size='xs'
                onClick={() => changePage(page - 1)}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <span className='self-center text-xs text-gray-500'>
                Page {page} of {Math.max(1, Math.ceil(total / limit))}
              </span>
              <Button
                variant='outline'
                size='xs'
                onClick={() => changePage(page + 1)}
                disabled={page * limit >= total}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsAnalyticsPage;
