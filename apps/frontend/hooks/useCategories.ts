import api from '@/lib/api';
import { Category } from '@/types/category.types';
import { useQuery } from '@tanstack/react-query';

export const getCategories = async (): Promise<Category[]> => {
  const res = await api.get('/categories');

  if (!res.data) {
    throw new Error('Failed to fetch categories');
  }

  return res.data;
};

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });
};
