import {
  ArrowDownCircle,
  ArrowUpCircle,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Button } from '../ui/button';

const QuickActions = () => {
  const actions = [
    {
      title: 'Add Product',
      description: 'Create new product',
      icon: Plus,
      href: '/products/create',
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      title: 'Stock In',
      description: 'Receive inventory',
      icon: ArrowDownCircle,
      href: '/transactions/stock-in',
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      title: 'Stock Out',
      description: 'Issue inventory',
      icon: ArrowUpCircle,
      href: '/transactions/stock-out',
      color: 'bg-red-500 hover:bg-red-600',
    },
    {
      title: 'Purchase Order',
      description: 'Create new PO',
      icon: ShoppingCart,
      href: '/purchase-orders/create',
      color: 'bg-purple-500 hover:bg-purple-600',
    },
  ];
  return (
    <div className='bg-white rounded-lg shadow p-3'>
      <h3 className='text-lg font-semibold text-gray-900 mb-4'>
        Quick Actions
      </h3>

      <div className='space-y-2'>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className={`flex items-center rounded-lg transition-colors`}
            >
              <Button variant='outline'>
                <Icon className='w-6 h-6' />
                <div className='font-medium'>{action.title}</div>
                {/* <div className='text-xs opacity-90'>{action.description}</div> */}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
