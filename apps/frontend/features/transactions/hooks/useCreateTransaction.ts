import api from '@/lib/api';
import { CreateStockTransactionPayload } from '@/schemas/src/transaction.schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const createTransaction = async (data: CreateStockTransactionPayload) => {
  try {
    const res = await api.post('/transactions', data);
    console.log(res.data);
    return res.data;
  } catch (err) {
    console.error('Error creating transaction:', err);
    console.log(err.response.data);
    throw err;
  }
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};
