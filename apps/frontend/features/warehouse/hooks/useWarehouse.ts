import api from '@/lib/api';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { Warehouse } from '@/types/warehouse.types';

const getWarehouses = async (): Promise<Warehouse[]> => {
  try {
    const res = await api.get<Warehouse[]>('/warehouses');
    return res.data;
  } catch (err: unknown) {
    console.error(err);
    const message = axios.isAxiosError<{ message?: string }>(err)
      ? err.response?.data?.message
      : undefined;
    throw new Error(
      message || 'Failed to fetch warehouses',
    );
  }
};

export const useWarehouses = () => {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn: getWarehouses,
  });
};
