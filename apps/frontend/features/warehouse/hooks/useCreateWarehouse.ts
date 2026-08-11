import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const createWarehouse = async (data: {
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  managerId: string;
}) => {
  try {
    const res = await api.post('/warehouses', data);
    return res.data;
  } catch (err: any) {
    console.error('Error creating warehouse:', err);
    console.log(err.response?.data);
    throw new Error(
      err.response?.data?.message || 'Failed to create warehouse',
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
