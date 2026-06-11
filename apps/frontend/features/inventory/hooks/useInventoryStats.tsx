import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const getInventoryStats = async () => {
  const res = await api.get('/inventory/stats/summary');
  if (!res.data) {
    throw new Error('Failed to fetch inventory stats');
  }
  return res.data;
};

export const useInventoryStats = () => {
  return useQuery({
    queryKey: ['inventoryStats'],
    queryFn: getInventoryStats,
  });
};
