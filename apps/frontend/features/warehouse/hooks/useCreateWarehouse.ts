import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

export interface CreateWarehouseInput {
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  managerId: string;
}

const createWarehouse = async (data: CreateWarehouseInput) => {
  try {
    const res = await api.post('/warehouses', data);
    return res.data;
  } catch (err: unknown) {
    console.error('Error creating warehouse:', err);
    const message = axios.isAxiosError<{ message?: string }>(err)
      ? err.response?.data?.message
      : undefined;
    throw new Error(
      message || 'Failed to create warehouse',
    );
  }
};

export const useCreateWarehouse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createWarehouse,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['warehouses'],
      });
    },
  });
};
