import { ReportRow } from '@/app/(app)/reports-analytics/page';
import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const BarChartReport = ({ chartData }: { chartData: ReportRow[] }) => {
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

export default BarChartReport;
