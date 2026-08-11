'use client';
import Search from '@/components/dashboard/Search';
import { StatCard } from '@/components/dashboard/StatCards';
import QuickActions from '@/features/inventory/components/InventoryQuickActions';
import InventoryTable from '@/features/inventory/components/InventoryTable';
import { useInventory } from '@/features/inventory/hooks/useInventory';
import { useInventoryStats } from '@/features/inventory/hooks/useInventoryStats';
import { nairaFormatCurrency } from '@/lib/utils/formatCurrency';
import { TagIcon, Warehouse } from 'lucide-react';
import React from 'react';

const InventoryPage = () => {
  const { data: inventory, isLoading, error } = useInventory({});
  const { data: inventoryStatsData } = useInventoryStats();

  const inventoryStats = [
    {
      title: 'Total Inventory',
      value: inventoryStatsData?.total || 0,
      icon: Warehouse,
    },
    {
      title: 'Inventory Value',
      value: inventoryStatsData?.inventoryValue
        ? nairaFormatCurrency(inventoryStatsData.inventoryValue)
        : 0,
      icon: TagIcon,
    },
    {
      title: 'Out of Stock Items',
      value: inventoryStatsData?.outOfStocksCount || 0,
      icon: Warehouse,
    },
  ];
  return (
    <div className='flex flex-col h-full min-w-0 p-2'>
      <div className='flex items-center justify-between p-2'>
        <h1 className='text-2xl'>Inventory</h1>
        <div>
          <Search />
        </div>
      </div>
      <div className='min-w-0'>
        <div className='grid grid-cols-4 gap-2 w-full'>
          {inventoryStats.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
            />
          ))}
          <QuickActions />
        </div>
        <InventoryTable />
      </div>
    </div>
  );
};

export default InventoryPage;
