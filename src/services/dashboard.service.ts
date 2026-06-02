import { api } from '@/lib/axios';
import type { ApiResponse, DashboardData } from '@/types';

export async function getDashboardStats(): Promise<DashboardData> {
  const { data } = await api.get<ApiResponse<DashboardData>>('/dashboard/stats');
  return data.data;
}
