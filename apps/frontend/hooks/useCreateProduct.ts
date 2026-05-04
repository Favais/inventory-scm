import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const createProduct = async (data: FormData) => {
  try {
    const res = await api.post('/products', data);
    console.log(res.data);
    return res.data;
  } catch (err) {
    console.error('Error creating product:', err);
    console.log(err.response.data);
    throw new Error('Failed to create product', err);
  }
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
