import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const colors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'];

const PieChartReport = ({ breakdown }) => {
  console.log(breakdown);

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
};

export default PieChartReport;
