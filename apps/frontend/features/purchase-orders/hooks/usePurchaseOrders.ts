import api from '@/lib/api';
import {
  PurchaseOrderInput,
  PurchaseOrdersResponse,
  ReceivePurchaseOrderInput,
} from '@/types/purchase-order.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface PurchaseOrderOptions {
  suppliers: { id: string; name: string; code: string }[];
}

export const usePurchaseOrders = (query: string) =>
  useQuery({
    queryKey: ['purchase-orders', query],
    queryFn: async () => {
      const response = await api.get<PurchaseOrdersResponse>(
        `/purchase-orders${query ? `?${query}` : ''}`,
      );
      return response.data;
    },
  });

export const usePurchaseOrderOptions = () =>
  useQuery({
    queryKey: ['purchase-order-options'],
    queryFn: async () => {
      const response = await api.get<PurchaseOrderOptions>(
        '/purchase-orders/options',
      );
      return response.data;
    },
  });

export const useCreatePurchaseOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PurchaseOrderInput) => {
      const response = await api.post('/purchase-orders', input);
      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
  });
};

export const usePurchaseOrderActions = () => {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });

  return {
    submit: useMutation({
      mutationFn: async (id: string) => {
        const response = await api.post(`/purchase-orders/${id}/submit`);
        return response.data;
      },
      onSuccess: invalidate,
    }),
    approve: useMutation({
      mutationFn: async ({ id, comment }: { id: string; comment: string }) => {
        const response = await api.post(`/purchase-orders/${id}/approve`, {
          comment,
        });
        return response.data;
      },
      onSuccess: invalidate,
    }),
    receive: useMutation({
      mutationFn: async ({ id, items }: ReceivePurchaseOrderInput) => {
        const response = await api.post(`/purchase-orders/${id}/receive`, {
          items,
        });
        return response.data;
      },
      onSuccess: invalidate,
    }),
  };
};
