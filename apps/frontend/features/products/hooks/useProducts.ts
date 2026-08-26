import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const getProducts = async (query: string) => {
  try {
    const res = await api.get(`/products?${query}`);
    if (!res.data) {
      throw new Error('Failed to fetch products');
    }
    return res.data;
  } catch (err) {
    console.error('Error fetching products:', err);
    console.log(err.response?.data);
    throw err;
  }
};

const useProducts = (query: string) => {
  return useQuery({
    queryKey: ['products', query],
    queryFn: () => getProducts(query),
    keepPreviousData: true,
  });
};

export default useProducts;
