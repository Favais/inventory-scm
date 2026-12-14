'use client';
import { SidebarTrigger } from '../ui/sidebar';
import NavBreadcrumb from './NavBreadcrumb';
import Search from './Search';
import { Button } from '../ui/button';
import { Bell } from 'lucide-react';
import { useUnreadCount } from '@/features/notification/hooks/useNotifications';
import NotificationBell from '@/features/notification/component/NotificationBell';

const DashboardHeader = () => {
  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className='flex items-center justify-between bg-white p-2 rounded-2xl m-2'>
      <div className='flex items-center'>
        <SidebarTrigger />
        <div className='ml-4'>
          <NavBreadcrumb />
          <p className='text-sm '>{todayDate}</p>
        </div>
      </div>
      <div className='flex items-center'>
        {/* <Search /> */}
        <NotificationBell />
      </div>
    </div>
  );
};

export default DashboardHeader;
