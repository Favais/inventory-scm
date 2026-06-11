import api from '@/lib/api';
import { Inventory } from '@/types/inventory.types';
import { useQuery } from '@tanstack/react-query';

const getInventory = async (
  searchParams: SearchInventoryDto,
): Promise<Inventory[]> => {
  try {
    const query = new URLSearchParams(
      searchParams as Record<string, string>,
    ).toString();
    const res = await api.get(`/inventory?${query}`);
    return res.data;
  } catch (err) {
    console.error('Error fetching inventory:', err);
    throw err;
  }
};

export const useInventory = (searchParams: SearchInventoryDto) => {
  return useQuery({
    queryKey: ['inventory', searchParams],
    queryFn: () => getInventory(searchParams),
    keepPreviousData: true,
  });
};
