import { useInventoryStats } from '@/features/inventory/hooks/useInventoryStats';
import React from 'react';
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ca } from 'zod/locales';

const stockData = [
  { name: 'Fiction', value: 420 },
  { name: 'Non-Fiction', value: 350 },
  { name: 'Educational', value: 500 },
  { name: 'Children', value: 300 },
  { name: 'Comics & Manga', value: 200 },
];

const salesData = [
  { name: 'Fiction', value: 310 },
  { name: 'Non-Fiction', value: 260 },
  { name: 'Educational', value: 790 },
  { name: 'Children', value: 210 },
  { name: 'Comics & Manga', value: 170 },
];

const COLORS = {
  Fiction: '#15475A',
  'Non-Fiction': '#F4AC45',
  Educational: '#75485E',
  Children: '#808F85',
  'Comics & Manga': '#3C6E71',
};
const CategoryDistribution = () => {
  const { data: inventory } = useInventoryStats({});
  const categoryData = inventory.topCategories.map((cat) => ({
    name: cat.categoryName,
    value: cat.totalStock,
  }));
  return (
    <div className='bg-white shadow rounded-lg p-3'>
      <div className='p-2'>
        <p className='text-sm font-medium'>Category Distribution</p>
      </div>
      <div className='grid grid-cols-2 items-center justify-center'>
        <div className='w-full h-full'>
          <PieChart
            style={{
              width: '100%',
              height: '100%',
              maxHeight: '40vh',
            }}
            responsive
          >
            {/* <Legend /> */}
            <Pie
              data={categoryData}
              dataKey={'value'}
              cx='50%'
              cy='50%'
              fill='#F4AC45'
              outerRadius='50%'
              innerRadius='30%'
              cornerRadius={6}
              paddingAngle={3}
              // label
            >
              {stockData.map((entry, index) => (
                <Cell
                  key={`stock-${index}`}
                  fill={COLORS[entry.name]}
                  opacity={0.7} // lighter to distinguish
                />
              ))}
            </Pie>
            <Pie
              data={categoryData}
              dataKey={'value'}
              cx='50%'
              cy='50%'
              fill='#15475A'
              innerRadius='60%'
              outerRadius='80%'
              cornerRadius={6}
              paddingAngle={3}
              // label
            >
              {salesData.map((entry, index) => (
                <Cell key={`sales-${index}`} fill={COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>
        <div className='space-y-3'>
          {stockData.map((item) => {
            const sales = salesData.find((s) => s.name === item.name);

            return (
              <div
                key={item.name}
                className='flex items-center justify-between border-b pb-2'
              >
                {/* LEFT: color + name */}
                <div className='flex items-center gap-3'>
                  <div
                    className='w-3 h-3 rounded-sm'
                    style={{ backgroundColor: COLORS[item.name] }}
                  />
                  <span className='text-sm font-medium'>{item.name}</span>
                </div>

                {/* RIGHT: values */}
                {/* <div className='text-sm text-gray-600 flex gap-4'>
                  <span>Stock: {item.value}</span>
                  <span>Sales: {sales?.value}</span>
                </div> */}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryDistribution;
