'use client';

import { StatCard } from '@/components/dashboard/StatCards';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  UserManagementFilters,
} from '@/features/user-management/components/UserManagementFilters';
import {
  UserManagementTable,
} from '@/features/user-management/components/UserManagementTable';
import { RoleCapabilitiesDialog } from '@/features/user-management/components/RoleCapabilitiesDialog';
import {
  useChangeUserRole,
  useSetUserStatus,
  useUsers,
} from '@/features/user-management/hooks/useUsers';
import { useAppSelector } from '@/lib/redux/hooks';
import { UserRole } from '@/types/auth.types';
import { ManagedUser } from '@/types/user-management.types';
import { AxiosError } from 'axios';
import { UserCheck, Users, UserX } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

const EMPTY_USERS: ManagedUser[] = [];

const errorMessage = (error: unknown, fallback: string) => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message;
    if (typeof message === 'string') return message;
  }
  return error instanceof Error ? error.message : fallback;
};

const displayName = (user: Pick<ManagedUser, 'firstName' | 'lastName'>) =>
  `${user.firstName} ${user.lastName}`.trim();

const UserManagementPage = () => {
  const { user: currentUser } = useAppSelector((state) => state.auth);
  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const canManageUsers = isAdmin || currentUser?.role === UserRole.MANAGER;
  const usersQuery = useUsers(canManageUsers);
  const changeRole = useChangeUserRole();
  const setStatus = useSetUserStatus();
  const changeRoleAsync = changeRole.mutateAsync;
  const setUserStatus = setStatus.mutateAsync;
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);

  const users = usersQuery.data ?? EMPTY_USERS;
  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return users.filter((candidate) => {
      const creatorName = candidate.createdBy
        ? displayName(candidate.createdBy)
        : '';
      const matchesSearch =
        !normalizedSearch ||
        [
          candidate.firstName,
          candidate.lastName,
          candidate.email,
          candidate.role,
          creatorName,
        ].some((value) => value.toLowerCase().includes(normalizedSearch));
      const matchesRole = roleFilter === 'all' || candidate.role === roleFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? candidate.isActive : !candidate.isActive);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [roleFilter, search, statusFilter, users]);

  const activeCount = users.filter((candidate) => candidate.isActive).length;
  const inactiveCount = users.length - activeCount;

  const handleRoleChange = useCallback(
    async (target: ManagedUser, role: UserRole) => {
      if (role === target.role) return;
      try {
        await changeRoleAsync({ id: target.id, role });
        toast.success(`${displayName(target)}'s role updated`);
      } catch (error) {
        toast.error(errorMessage(error, 'Unable to update user role'));
      }
    },
    [changeRoleAsync],
  );

  const handleStatusChange = useCallback(
    async (target: ManagedUser) => {
      const isActive = !target.isActive;
      if (
        isActive === false &&
        !window.confirm(
          `Deactivate ${displayName(target)}? They will lose access immediately, and their history will be retained.`,
        )
      ) {
        return;
      }

      try {
        await setUserStatus({ id: target.id, isActive });
        toast.success(
          `${displayName(target)} ${isActive ? 'activated' : 'deactivated'}`,
        );
      } catch (error) {
        toast.error(errorMessage(error, 'Unable to update user status'));
      }
    },
    [setUserStatus],
  );

  if (!canManageUsers) {
    return (
      <div className='flex h-full items-center justify-center p-6'>
        <Card className='max-w-lg'>
          <CardHeader>
            <CardTitle>Access restricted</CardTitle>
            <CardDescription>
              Only administrators and managers can view or manage users.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className='flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-4'>
      <div>
        <h1 className='text-2xl font-semibold'>User Management</h1>
        <p className='text-sm text-muted-foreground'>
          Review access, update roles, and manage account status.
        </p>
      </div>

      <div className='grid gap-3 sm:grid-cols-3'>
        <StatCard title='Total Users' value={users.length} icon={Users} />
        <StatCard title='Active' value={activeCount} icon={UserCheck} />
        <StatCard title='Inactive' value={inactiveCount} icon={UserX} />
      </div>

      <UserManagementFilters
        search={search}
        onSearchChange={setSearch}
        role={roleFilter}
        onRoleChange={setRoleFilter}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        filteredCount={filteredUsers.length}
        totalCount={users.length}
      />

      <UserManagementTable
        users={filteredUsers}
        isLoading={usersQuery.isLoading}
        error={
          usersQuery.isError
            ? errorMessage(usersQuery.error, 'Unable to load users.')
            : null
        }
        currentUserId={currentUser?.id}
        currentUserRole={currentUser?.role as UserRole | undefined}
        isUpdatingRole={changeRole.isPending}
        isUpdatingStatus={setStatus.isPending}
        onRoleChange={handleRoleChange}
        onStatusChange={handleStatusChange}
        onViewCapabilities={setSelectedUser}
      />

      <RoleCapabilitiesDialog
        user={selectedUser}
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      />
    </div>
  );
};

export default UserManagementPage;
