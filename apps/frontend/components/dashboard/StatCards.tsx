import { DollarSign, Loader, Loader2, type LucideIcon } from 'lucide-react';
import { useInventoryStats } from '@/features/inventory/hooks/useInventoryStats';
import { nairaFormatCurrency } from '@/lib/utils/formatCurrency';
import SpinLoader from '../SpinLoader';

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

export const StatCard = ({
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
      className={`relative bg-white rounded-lg shadow p-3 ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
      onClick={onClick}
    >
      <div className='flex gap-4 justify-between'>
        <div className='space-y-6'>
          <p className='text-sm font-medium text-gray-600 whitespace-nowrap'>
            {title}
          </p>
          <p className='mt-2 text-3xl font-bold text-gray-900'>{value}</p>
        </div>
        <div className='flex w-full items-end justify-end z-10'>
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
        <div
          className={`absolute right-5 top-4 z-0 p-3 opacity-15 rounded-full ${colorClasses[color]}`}
        >
          <Icon className='w-10 h-10' />
        </div>
      </div>
    </div>
  );
};

export const StatCards = () => {
  const { data: inventoryStats, isLoading } = useInventoryStats();

  const stats = [
    {
      title: 'Total Inventory',
      value: inventoryStats ? (
        inventoryStats.total
      ) : (
        <Loader2 className='animate-spin' />
      ),
      icon: DollarSign,
      trend: { value: 5, isPositive: true },
      color: 'blue',
    },
    {
      title: 'Inventory Value',
      value: inventoryStats ? (
        nairaFormatCurrency(inventoryStats.inventoryValue)
      ) : (
        <Loader2 className='animate-spin' />
      ),
      icon: DollarSign,
      trend: { value: -2, isPositive: false },
      color: 'green',
    },
    {
      title: 'Out of Stock Items',
      value: inventoryStats ? (
        inventoryStats.outOfStocksCount
      ) : (
        <Loader2 className='animate-spin' />
      ),
      icon: DollarSign,
      trend: { value: 10, isPositive: false },
      color: 'red',
    },
  ];
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
      {stats.map((stat: any, idx: number) => {
        return (
          <StatCard
            key={idx}
            title={stat.title}
            value={stat.value}
            trend={stat.trend}
            color={stat.color}
            icon={stat.icon}
            onClick={stat.onClick}
          />
        );
      })}
    </div>
  );
};
