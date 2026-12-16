'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { UserActionsMenu } from '@/features/user-management/components/UserActionsMenu';
import { UserRole } from '@/types/auth.types';
import { ManagedUser } from '@/types/user-management.types';
import { memo } from 'react';

interface UserManagementTableProps {
  users: ManagedUser[];
  isLoading: boolean;
  error: string | null;
  currentUserId?: string;
  currentUserRole?: UserRole;
  isUpdatingRole: boolean;
  isUpdatingStatus: boolean;
  onRoleChange: (user: ManagedUser, role: UserRole) => void;
  onStatusChange: (user: ManagedUser) => void;
  onViewCapabilities: (user: ManagedUser) => void;
}

const displayName = (user: Pick<ManagedUser, 'firstName' | 'lastName'>) =>
  `${user.firstName} ${user.lastName}`.trim();

const formatDate = (value: string | null) => {
  if (!value) return 'Never';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Unknown'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: value.includes('T') ? 'short' : undefined,
      }).format(date);
};

export const UserManagementTable = memo(function UserManagementTable({
  users,
  isLoading,
  error,
  currentUserId,
  currentUserRole,
  isUpdatingRole,
  isUpdatingStatus,
  onRoleChange,
  onStatusChange,
  onViewCapabilities,
}: UserManagementTableProps) {
  return (
    <Card className='min-h-0 bg-white text-black'>
      <CardContent className='p-0'>
        {error ? (
          <p role='alert' className='p-6 text-sm text-red-600'>
            {error}
          </p>
        ) : isLoading ? (
          <p className='p-6 text-sm text-muted-foreground'>Loading users...</p>
        ) : users.length === 0 ? (
          <p className='p-6 text-sm text-muted-foreground'>
            No users match these filters.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead>Added</TableHead>
                <TableHead>Added by</TableHead>
                <TableHead className='text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className='font-medium'>{displayName(user)}</div>
                    <div className='text-xs text-muted-foreground'>
                      {user.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant='outline'>{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? 'default' : 'outline'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(user.lastLogin)}</TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                  <TableCell>
                    {user.createdBy ? displayName(user.createdBy) : '-'}
                  </TableCell>
                  <TableCell className='text-right'>
                    <UserActionsMenu
                      user={user}
                      currentUserId={currentUserId}
                      currentUserRole={currentUserRole}
                      isUpdatingRole={isUpdatingRole}
                      isUpdatingStatus={isUpdatingStatus}
                      onRoleChange={onRoleChange}
                      onStatusChange={onStatusChange}
                      onViewCapabilities={onViewCapabilities}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
});
