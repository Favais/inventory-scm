import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import React from 'react';

const QuickActions = () => {
  const actions = [
    {
      title: 'Stock In',
      description: 'Receive inventory',
      icon: ArrowDownCircle,
      href: '/transactions/stock-in',
      color: 'bg-primary hover:bg-primary/90',
    },
    {
      title: 'Stock Out',
      description: 'Issue inventory',
      icon: ArrowUpCircle,
      href: '/transactions/stock-out',
      color: 'bg-accent hover:bg-accent/90',
    },
  ];
  return (
    <div className='bg-white rounded-lg shadow p-2'>
      <h3 className='text-lg font-semibold'>Quick Actions</h3>
      <div className='space-y-2 mt-2'>
        {actions.map((action, index) => (
          <a
            key={index}
            href={action.href}
            className={`flex items-center space-x-1 p-2 rounded-md ${action.color} text-white`}
          >
            <action.icon className='w-5 h-5' />
            <div>
              <h4 className='font-medium'>{action.title}</h4>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
