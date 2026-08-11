import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const getWarehouses = async () => {
  try {
    const res = await api.get('/warehouses');
    return res.data;
  } catch (err: any) {
    console.error(err);
    throw new Error(
      err.response?.data?.message || 'Failed to fetch warehouses',
    );
  }
};

export const useWarehouses = () => {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn: getWarehouses,
  });
};
