'use client';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import React from 'react';
import { useUnreadCount } from '../hooks/useNotifications';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import NotificationList from './NotificationList';

const NotificationBell = () => {
  const { data: unreadCount } = useUnreadCount();

  return (
    <div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant='outline' className='ml-4 relative'>
            <Bell />
            {unreadCount !== undefined && unreadCount > 0 && (
              <span className='absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center'>
                {unreadCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align='end' className='min-w-md'>
          <PopoverHeader>
            <PopoverTitle>Notifications</PopoverTitle>
            <PopoverDescription></PopoverDescription>
          </PopoverHeader>
          <NotificationList />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default NotificationBell;
