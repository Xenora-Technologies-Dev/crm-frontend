import type { User } from '@/types/api.types';

export type UserRole = User['role'];

export interface UserFormData {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  mobile?: string;
  role: UserRole;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}
