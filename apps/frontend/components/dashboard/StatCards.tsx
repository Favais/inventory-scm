import React from 'react';
import { DollarSign, LucideIcon } from 'lucide-react';
import { mockStatCards } from '@/lib/utils/mockStats';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  onClick?: () => void;
}

const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  color = 'blue',
  onClick,
}: StatCardProps) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div
      className={`bg-white rounded-lg shadow p-3 ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
      onClick={onClick}
    >
      <div className='flex gap-4 justify-between'>
        <div className='space-y-6'>
          <p className='text-sm font-medium text-gray-600 whitespace-nowrap'>
            {title}
          </p>
          <p className='mt-2 text-3xl font-bold text-gray-900'>{value}</p>
        </div>
        <div className='flex w-full items-end justify-end'>
          {trend && (
            <div
              className={`mt-2 text-sm flex flex-col text-right justify-between ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}
            >
              <p>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </p>
              <span className='text-gray-500 ml-1'>vs last month</span>
            </div>
          )}
        </div>
        {/* <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon className='w-8 h-8' />
        </div> */}
      </div>
    </div>
  );
};

export const StatCards = () => {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
      {mockStatCards.map((mockstat, idx) => {
        return (
          <StatCard
            key={idx}
            title={mockstat.title}
            value={mockstat.value}
            trend={mockstat.trend}
            color={mockstat.color}
            icon={mockstat.icon}
            onClick={mockstat.onClick}
          />
        );
      })}
    </div>
  );
};
