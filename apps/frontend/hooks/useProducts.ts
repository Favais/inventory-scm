import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const getProducts = async (query: string) => {
  try {
    const res = await api.get(`/api/products${query}`);
    if (!res.ok) {
      throw new Error('Failed to fetch products');
    }
    return res.json();
  } catch (err) {
    console.error('Error fetching products:', err);
    throw err;
  }
};

const useProducts = (query: string) => {
  return useQuery({
    queryKey: ['products', query],
    queryFn: ({ queryKey }) => {
      const [, query] = queryKey;
      return getProducts(query);
    },
    keepPreviousData: true,
  });
};

export default useProducts;
