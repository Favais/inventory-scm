import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const LineChartReport = ({ trend }: { trend: any[] }) => {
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
};

export default LineChartReport;
