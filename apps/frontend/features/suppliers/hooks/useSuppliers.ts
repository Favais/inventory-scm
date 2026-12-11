import api from '@/lib/api';
import {
  Supplier,
  SupplierInput,
  SupplierPerformance,
  SuppliersResponse,
} from '@/types/supplier.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useSuppliers = (query: string) =>
  useQuery({
    queryKey: ['suppliers', query],
    queryFn: async () => {
      const response = await api.get<SuppliersResponse>(
        `/suppliers${query ? `?${query}` : ''}`,
      );
      return response.data;
    },
  });

export const useSupplier = (id: string | null, enabled: boolean) =>
  useQuery({
    queryKey: ['supplier', id],
    enabled: Boolean(id) && enabled,
    queryFn: async () => {
      if (!id) throw new Error('Supplier ID is required');
      const response = await api.get<SupplierPerformance>(`/suppliers/${id}`);
      return response.data;
    },
  });

const invalidateSupplierData = (queryClient: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
    queryClient.invalidateQueries({ queryKey: ['supplier'] }),
    queryClient.invalidateQueries({ queryKey: ['purchase-order-options'] }),
    queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
  ]);

export const useCreateSupplier = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SupplierInput) => {
      const response = await api.post<Supplier>('/suppliers', input);
      return response.data;
    },
    onSuccess: () => invalidateSupplierData(queryClient),
  });
};

export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: Partial<SupplierInput> & { isActive?: boolean };
    }) => {
      const response = await api.put<Supplier>(`/suppliers/${id}`, input);
      return response.data;
    },
    onSuccess: () => invalidateSupplierData(queryClient),
  });
};

export const useDeactivateSupplier = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<Supplier>(`/suppliers/${id}`);
      return response.data;
    },
    onSuccess: () => invalidateSupplierData(queryClient),
  });
};
