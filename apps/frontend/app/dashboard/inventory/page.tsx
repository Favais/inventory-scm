import Search from '@/components/dashboard/Search';
import React from 'react';

const InventoryPage = () => {
  return (
    <div className='flex flex-col h-full p-2'>
      <div className='flex items-center justify-between p-2'>
        <h1 className='text-2xl'>Inventory</h1>
        <div>
          <Search />
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
