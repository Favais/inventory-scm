import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import NotificationItem from './NotificationItem';
import { Loader, Loader2 } from 'lucide-react';

const NotificationList = () => {
  const { data: notifications, isLoading } = useNotifications();
  return (
    <div className=''>
      {isLoading && <Loader2 className='spin-out' />}
      {notifications?.map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </div>
  );
};

export default NotificationList;
