import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import {
  BadgeCheck,
  Bell,
  FileCheck,
  FileClock,
  PackageCheck,
  PackageMinus,
} from 'lucide-react';
import { Notification, NotificationType } from '@/types/notification.types';

const NotificationItem = ({ notification }: { notification: Notification }) => {
  const notificationIcon = (notificationType: NotificationType) => {
    switch (notificationType) {
      case 'LOW_STOCK':
        return <PackageMinus className='text-blue-500' />;
      case 'OUT_OF_STOCK':
        return <Bell className='text-yellow-500' />;
      case 'TRANSACTION':
        return <Bell className='text-green-500' />;
      case 'TRANSFER':
        return <Bell className='text-purple-500' />;
      case 'PO_PENDING_APPROVAL':
        return (
          <FileClock className='text-orange-500 bg-orange-200 p-1 rounded-2xl ' />
        );
      case 'PO_APPROVED':
        return (
          <BadgeCheck className='text-green-500 bg-green-200 p-1 rounded-2xl' />
        );
      case 'PO_RECEIVED':
        return (
          <PackageCheck className='text-blue-500 bg-blue-200 p-1 rounded-2xl' />
        );
      default:
        return <Bell />;
    }
  };

  console.log(notification);

  return (
    <div className='border-b border-gray-200 py-2'>
      <li key={notification.id} className='list-none'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-start gap-3'>
            <span className=''>{notificationIcon(notification.type)}</span>
            <div className='flex flex-col gap-1'>
              <span className='font-semibold'>{notification.title}</span>
              <span className=''>{notification.message}</span>
            </div>
          </div>
          {!notification.isRead && (
            <span className='rounded-full p-1 bg-blue-500'></span>
          )}
        </div>
      </li>
    </div>
  );
};

export default NotificationItem;
