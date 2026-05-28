import api from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const updateProduct = async ({
  productId,
  data,
}: {
  productId: string;
  data: FormData;
}) => {
  const res = await api.put(`/products/${productId}`, data);
  return res;
};

export const useUpdateProduct = () => {
  const QueryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      QueryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
