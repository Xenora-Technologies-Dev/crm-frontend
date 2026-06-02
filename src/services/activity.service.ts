import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { Activity } from '@/types/activity.types';

export async function getLeadActivities(leadId: string) {
  const { data } = await api.get<ApiResponse<{ activities: Activity[] }>>(
    `/activities/lead/${leadId}`
  );
  return data.data.activities;
}

export async function getCustomerActivities(customerId: string) {
  const { data } = await api.get<ApiResponse<{ activities: Activity[] }>>(
    `/activities/customer/${customerId}`
  );
  return data.data.activities;
}

export async function getProjectActivities(projectId: string) {
  const { data } = await api.get<ApiResponse<{ activities: Activity[] }>>(
    `/activities/project-enquiry/${projectId}`
  );
  return data.data.activities;
}
