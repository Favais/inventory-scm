'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserRole } from '@/types/auth.types';
import { Search, User2 } from 'lucide-react';

const roles = [
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.CLERK,
  UserRole.VIEWER,
];

interface UserManagementFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  role: string;
  onRoleChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  filteredCount: number;
  totalCount: number;
}

export const UserManagementFilters = ({
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  filteredCount,
  totalCount,
}: UserManagementFiltersProps) => (
  <div className='flex flex-wrap items-center gap-3 rounded-xl bg-white p-3'>
    <div className='relative min-w-56 flex-1 sm:max-w-sm'>
      <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
      <Input
        aria-label='Search users'
        placeholder='Search name, email, creator'
        value={search}
        className='pl-9'
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
    <Select value={role} onValueChange={onRoleChange}>
      <SelectTrigger
        aria-label='Filter users by role'
        className='w-fit rounded-2xl'
      >
        <SelectValue>
          <div className='flex gap-2'>
            <User2 />
            <span>{role === 'all' ? 'Role' : role}</span>
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value='all'>All roles</SelectItem>
        {roles.map((userRole) => (
          <SelectItem key={userRole} value={userRole}>
            {userRole}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <Select value={status} onValueChange={onStatusChange}>
      <SelectTrigger
        aria-label='Filter users by status'
        className='w-fit rounded-2xl'
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value='all'>All statuses</SelectItem>
        <SelectItem value='active'>Active</SelectItem>
        <SelectItem value='inactive'>Inactive</SelectItem>
      </SelectContent>
    </Select>
    <span className='ml-auto text-sm text-muted-foreground'>
      {filteredCount} of {totalCount} users
    </span>
  </div>
);
