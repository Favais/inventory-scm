'use client';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useRoleCapabilities } from '@/features/user-management/hooks/useUsers';
import { ManagedUser } from '@/types/user-management.types';
import { AxiosError } from 'axios';
import { ShieldCheck } from 'lucide-react';

interface RoleCapabilitiesDialogProps {
  user: ManagedUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const displayName = (user: Pick<ManagedUser, 'firstName' | 'lastName'>) =>
  `${user.firstName} ${user.lastName}`.trim();

const resourceLabel = (resource: string) =>
  resource
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (character) => character.toUpperCase());

const errorMessage = (error: unknown) => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message;
    if (typeof message === 'string') return message;
  }
  return error instanceof Error ? error.message : 'Unable to load capabilities.';
};

export const RoleCapabilitiesDialog = ({
  user,
  open,
  onOpenChange,
}: RoleCapabilitiesDialogProps) => {
  const capabilitiesQuery = useRoleCapabilities(user?.role);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[85vh] max-w-3xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <ShieldCheck className='size-5' />
            {user ? `Access for ${displayName(user)}` : 'Role capabilities'}
          </DialogTitle>
          <DialogDescription>
            Capabilities are assigned by the {user?.role ?? 'selected'} role and
            are read-only.
          </DialogDescription>
        </DialogHeader>

        {capabilitiesQuery.isLoading ? (
          <p className='text-sm text-muted-foreground'>
            Loading role capabilities...
          </p>
        ) : capabilitiesQuery.isError ? (
          <p role='alert' className='text-sm text-red-600'>
            {errorMessage(capabilitiesQuery.error)}
          </p>
        ) : (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {Object.entries(capabilitiesQuery.data?.capabilities ?? {}).map(
              ([resource, actions]) => (
                <div key={resource} className='rounded-lg border p-3'>
                  <h3 className='font-medium'>{resourceLabel(resource)}</h3>
                  {actions.length ? (
                    <ul className='mt-2 flex flex-wrap gap-1.5'>
                      {actions.map((action) => (
                        <li key={action}>
                          <Badge variant='outline'>
                            {action.replaceAll('_', ' ')}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='mt-2 text-sm text-muted-foreground'>
                      No access
                    </p>
                  )}
                </div>
              ),
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
