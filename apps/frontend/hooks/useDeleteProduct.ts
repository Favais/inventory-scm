import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const deleteProduct = async ({ productId }: { productId: string }) => {
  const res = await api.delete(`/products/${productId}`);
  return res;
};

export const useDeleteProduct = () => {
  const QueryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      QueryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
