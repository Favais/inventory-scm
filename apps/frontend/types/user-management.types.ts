import { UserRole } from './auth.types';

export interface ManagedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  createdBy: {
    id: string;
    firstName: string;
    lastName: string;
    role: UserRole;
  } | null;
}

export type RoleCapabilities = Record<string, string[]>;

export interface RoleCapabilitiesResponse {
  role: UserRole;
  capabilities: RoleCapabilities;
}
