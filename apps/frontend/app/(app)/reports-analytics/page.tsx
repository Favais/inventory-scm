'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWarehouses } from '@/features/warehouse/hooks/useWarehouse';
import { useCategories } from '@/features/categories/hooks/useCategories';
import {
  downloadReport,
  ReportType,
} from '@/features/reports/hooks/useReports';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InventoryValuationReport from '@/features/reports/components/InventoryValuationReport';
import StockMovementReport from '@/features/reports/components/StockMovementReport';
import LowStockReport from '@/features/reports/components/LowStockReport';

const colors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'];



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
        value={activeTab}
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

      <div className='flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800'>
        <Sparkles className='h-4 w-4' />
        <span>
          <strong>AI summary:</strong> Coming soon. AI-generated report insights
          are not available yet.
        </span>
      </div>
    </div>
  );
};

export default ReportsAnalyticsPage;
