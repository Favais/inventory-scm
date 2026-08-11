import { Button } from '@/components/ui/button';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import StockIn from './AddTransaction';
import AddTransaction from './AddTransaction';
import StockTransaction from './StockTransaction';

const QuickActions = () => {
  return (
    <div className='bg-white rounded-lg shadow p-2'>
      <h3 className='text-lg font-semibold'>Quick Actions</h3>
      <div className=' mt-2'>
        <StockTransaction />
        {/* <AddTransaction /> */}
      </div>
    </div>
  );
};

export default QuickActions;
