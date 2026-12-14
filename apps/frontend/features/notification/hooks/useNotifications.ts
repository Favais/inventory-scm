import api from '@/lib/api';
import { Notification } from '@/types/notification.types';
import { useQuery } from '@tanstack/react-query';

export const useUnreadCount = () => {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const response = await api.get<{ count: number }>(
        '/notifications/unread-count',
      );

      return response.data.count;
    },
  });
};

export const useNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get<Notification[]>('/notifications');
      return response.data;
    },
  });
};
