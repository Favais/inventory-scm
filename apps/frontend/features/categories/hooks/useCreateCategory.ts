import api from '@/lib/api';
import { CategoryFormValues } from '@/schemas/src/category.schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const createCategory = async (data: CategoryFormValues) => {
  const res = await api.post('/categories', data);
  return res.data;
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};
