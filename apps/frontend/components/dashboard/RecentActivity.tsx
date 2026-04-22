import React from 'react';
import { Table, TableHeader } from '../ui/table';
import DataTable from '../tables/DataTable';
import type { RecentActivity } from '../tables/columns';
import { RecentActivityColumn } from '../tables/columns';

const RecentActivity = () => {
  const recentActivityData: RecentActivity[] = [
    {
      date: '2026-04-21',
      productName: 'Things Fall Apart',
      category: 'Novel',
      quantity: 3,
      amount: 7500,
      status: 'Completed',
    },
    {
      date: '2026-04-21',
      productName: 'Rich Dad Poor Dad',
      category: 'Finance',
      quantity: 2,
      amount: 6000,
      status: 'Completed',
    },
    {
      date: '2026-04-20',
      productName: 'New Oxford Dictionary',
      category: 'Education',
      quantity: 5,
      amount: 25000,
      status: 'Completed',
    },
    {
      date: '2026-04-20',
      productName: 'JAMB Past Questions',
      category: 'Exam Prep',
      quantity: 10,
      amount: 15000,
      status: 'Pending',
    },
    {
      date: '2026-04-19',
      productName: 'Atomic Habits',
      category: 'Self Help',
      quantity: 4,
      amount: 12000,
      status: 'Completed',
    },
    {
      date: '2026-04-19',
      productName: 'Half of a Yellow Sun',
      category: 'Novel',
      quantity: 2,
      amount: 5000,
      status: 'Completed',
    },
    {
      date: '2026-04-18',
      productName: 'Primary School Mathematics',
      category: 'Education',
      quantity: 6,
      amount: 9000,
      status: 'Cancelled',
    },
    {
      date: '2026-04-18',
      productName: 'Bible (NIV)',
      category: 'Religious',
      quantity: 3,
      amount: 10500,
      status: 'Completed',
    },
  ];
  return (
    <div className='rounded-lg shadow p-4'>
      <DataTable columns={RecentActivityColumn} data={recentActivityData} />
    </div>
  );
};

export default RecentActivity;
