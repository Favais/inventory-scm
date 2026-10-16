import api from '@/lib/api';
import { StockTransaction } from '@/types/transaction.types';
import { useQuery } from '@tanstack/react-query';

const getTransactions = async (query: string): Promise<StockTransaction[]> => {
  const response = await api.get<StockTransaction[]>(
    `/transactions${query ? `?${query}` : ''}`,
  );
  return response.data;
};

export const useTransactions = (query: string) =>
  useQuery({
    queryKey: ['transactions', query],
    queryFn: () => getTransactions(query),
  });
