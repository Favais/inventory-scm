import React from 'react';
import { SidebarTrigger } from '../ui/sidebar';

const DashboardHeader = () => {
  return (
    <div className='flex items-center'>
      <SidebarTrigger />
      <div></div>
    </div>
  );
};

export default DashboardHeader;
