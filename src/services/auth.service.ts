import { api } from '@/lib/axios';
import type { ApiResponse, LoginResponse } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
  return data.data;
}

export async function logout(refreshToken: string): Promise<void> {
  await api.post('/auth/logout', { refreshToken });
}

export async function getProfile() {
  const { data } = await api.get<ApiResponse<{ user: LoginResponse['user'] }>>('/auth/me');
  return data.data.user;
}

export async function getPermissions() {
  const { data } = await api.get<ApiResponse<{ modules: string[]; role: string }>>('/auth/permissions');
  return data.data;
}
