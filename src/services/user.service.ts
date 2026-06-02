import { api } from '@/lib/axios';
import { nullifyEmptyStrings } from '@/lib/apiPayload';
import type { ApiResponse, User } from '@/types';
import type { UserFormData, UserListParams } from '@/types/user.types';

function prepareUserPayload(payload: Partial<UserFormData>) {
  const body = nullifyEmptyStrings(payload as Record<string, unknown>) as Partial<UserFormData>;
  if (!body.password) delete body.password;
  return body;
}

export async function getAssignees() {
  const { data } = await api.get<ApiResponse<{ users: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'role'>[] }>>(
    '/users/assignees'
  );
  return data.data.users;
}

export async function getUsers(params: UserListParams) {
  const { data } = await api.get<ApiResponse<User[]>>('/users', { params });
  return { users: data.data, meta: data.meta };
}

export async function getUser(id: string) {
  const { data } = await api.get<ApiResponse<{ user: User }>>(`/users/${id}`);
  return data.data.user;
}

export async function createUser(payload: UserFormData) {
  const { data } = await api.post<ApiResponse<{ user: User }>>('/users', prepareUserPayload(payload));
  return data.data.user;
}

export async function updateUser(id: string, payload: Partial<UserFormData>) {
  const { data } = await api.patch<ApiResponse<{ user: User }>>(`/users/${id}`, prepareUserPayload(payload));
  return data.data.user;
}

export async function activateUser(id: string) {
  const { data } = await api.patch<ApiResponse<{ user: User }>>(`/users/${id}/activate`);
  return data.data.user;
}

export async function deactivateUser(id: string) {
  const { data } = await api.patch<ApiResponse<{ user: User }>>(`/users/${id}/deactivate`);
  return data.data.user;
}

export async function resetUserPassword(id: string, password: string) {
  await api.patch(`/users/${id}/reset-password`, { password });
}
