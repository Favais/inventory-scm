'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserRole } from '@/types/auth.types';
import { ManagedUser } from '@/types/user-management.types';
import { Eye, MoreHorizontal, Shield, UserCheck, UserX } from 'lucide-react';

const roles = [
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.CLERK,
  UserRole.VIEWER,
];

interface UserActionsMenuProps {
  user: ManagedUser;
  currentUserId?: string;
  currentUserRole?: UserRole;
  isUpdatingRole: boolean;
  isUpdatingStatus: boolean;
  onRoleChange: (user: ManagedUser, role: UserRole) => void;
  onStatusChange: (user: ManagedUser) => void;
  onViewCapabilities: (user: ManagedUser) => void;
}

export const UserActionsMenu = ({
  user,
  currentUserId,
  currentUserRole,
  isUpdatingRole,
  isUpdatingStatus,
  onRoleChange,
  onStatusChange,
  onViewCapabilities,
}: UserActionsMenuProps) => {
  const isAdmin = currentUserRole === UserRole.ADMIN;
  const isSelf = user.id === currentUserId;
  const canManageTarget = isAdmin || user.role !== UserRole.ADMIN;
  const canChangeRole = canManageTarget && (!isSelf || isAdmin);
  const canChangeStatus = canManageTarget && !isSelf;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={`Actions for ${user.firstName} ${user.lastName}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-52'>
        <DropdownMenuLabel>Manage user</DropdownMenuLabel>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={!canChangeRole || isUpdatingRole}>
            <Shield />
            Change role
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={user.role}
              onValueChange={(value) => {
                const nextRole = roles.find((role) => role === value);
                if (nextRole) onRoleChange(user, nextRole);
              }}
            >
              {roles
                .filter((role) => isAdmin || role !== UserRole.ADMIN)
                .map((role) => (
                  <DropdownMenuRadioItem
                    key={role}
                    value={role}
                    disabled={isUpdatingRole}
                  >
                    {role}
                  </DropdownMenuRadioItem>
                ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => onViewCapabilities(user)}>
          <Eye />
          View capabilities
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={!canChangeStatus || isUpdatingStatus}
          variant={user.isActive ? 'destructive' : 'default'}
          onSelect={() => onStatusChange(user)}
        >
          {user.isActive ? <UserX /> : <UserCheck />}
          {user.isActive ? 'Deactivate account' : 'Activate account'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
