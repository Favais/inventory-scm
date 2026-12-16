export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  CLERK = 'CLERK',
  VIEWER = 'VIEWER',
}
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  managedWarehouse: { name: string }[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoadUserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}
