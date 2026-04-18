import React from 'react';
import { SidebarTrigger } from '../ui/sidebar';
import NavBreadcrumb from './NavBreadcrumb';
import Search from './Search';
import { Button } from '../ui/button';
import { Bell } from 'lucide-react';

const DashboardHeader = () => {
  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return (
    <div className='flex items-center justify-between bg-black/10 p-2 mb-4 rounded-t-2xl'>
      <div className='flex items-center'>
        <SidebarTrigger />
        <div className='ml-4'>
          <NavBreadcrumb />
          <p className='text-sm '>{todayDate}</p>
        </div>
      </div>
      <div className='flex items-center'>
        <Search />
        <Button variant='outline' className='ml-4'>
          <Bell />
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
