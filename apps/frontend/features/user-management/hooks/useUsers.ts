import api from '@/lib/api';
import { UserRole } from '@/types/auth.types';
import {
  ManagedUser,
  RoleCapabilitiesResponse,
} from '@/types/user-management.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useUsers = (enabled: boolean) =>
  useQuery({
    queryKey: ['users'],
    enabled,
    queryFn: async () => {
      const response = await api.get<ManagedUser[]>('/user');
      return response.data;
    },
  });

export const useRoleCapabilities = (role: UserRole | undefined) =>
  useQuery({
    queryKey: ['user-role-capabilities', role],
    enabled: Boolean(role),
    queryFn: async () => {
      if (!role) throw new Error('Role is required to load capabilities');
      const response = await api.get<RoleCapabilitiesResponse>(
        `/user/roles/capabilities?role=${role}`,
      );
      return response.data;
    },
  });

const useUpdateUser = <TInput,>(
  mutationFn: (input: TInput) => Promise<ManagedUser>,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

export const useChangeUserRole = () =>
  useUpdateUser(async ({ id, role }: { id: string; role: UserRole }) => {
    const response = await api.patch<ManagedUser>(`/user/${id}/role`, { role });
    return response.data;
  });

export const useSetUserStatus = () =>
  useUpdateUser(async ({ id, isActive }: { id: string; isActive: boolean }) => {
    const response = await api.patch<ManagedUser>(`/user/${id}/status`, {
      isActive,
    });
    return response.data;
  });
