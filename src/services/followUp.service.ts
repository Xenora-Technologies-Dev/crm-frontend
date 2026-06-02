import { api } from '@/lib/axios';
import { nullifyEmptyStrings, toIsoDateTime } from '@/lib/apiPayload';
import type { ApiResponse } from '@/types';
import type { FollowUp, FollowUpFormData, FollowUpWidgets } from '@/types/followUp.types';

function prepareFollowUpPayload(payload: Partial<FollowUpFormData>) {
  const body = nullifyEmptyStrings(payload as Record<string, unknown>) as Partial<FollowUpFormData>;
  if (body.followUpDate) body.followUpDate = toIsoDateTime(body.followUpDate) ?? body.followUpDate;
  if (body.nextFollowUpDate) {
    body.nextFollowUpDate = toIsoDateTime(body.nextFollowUpDate) ?? body.nextFollowUpDate;
  }
  return body;
}

export async function getFollowUps(params: Record<string, unknown>) {
  const { data } = await api.get<ApiResponse<FollowUp[]>>('/follow-ups', { params });
  return { followUps: data.data, meta: data.meta };
}

export async function getFollowUpWidgets() {
  const { data } = await api.get<ApiResponse<FollowUpWidgets>>('/follow-ups/widgets');
  return data.data;
}

export async function createFollowUp(payload: FollowUpFormData) {
  const { data } = await api.post<ApiResponse<{ followUp: FollowUp }>>(
    '/follow-ups',
    prepareFollowUpPayload(payload)
  );
  return data.data.followUp;
}

export async function updateFollowUp(id: string, payload: Partial<FollowUpFormData>) {
  const { data } = await api.patch<ApiResponse<{ followUp: FollowUp }>>(
    `/follow-ups/${id}`,
    prepareFollowUpPayload(payload)
  );
  return data.data.followUp;
}

export async function getFollowUp(id: string) {
  const { data } = await api.get<ApiResponse<{ followUp: FollowUp }>>(`/follow-ups/${id}`);
  return data.data.followUp;
}

export async function completeFollowUp(id: string) {
  const { data } = await api.patch<ApiResponse<{ followUp: FollowUp }>>(`/follow-ups/${id}/complete`);
  return data.data.followUp;
}

export async function rescheduleFollowUp(
  id: string,
  payload: { followUpDate: string; nextFollowUpDate?: string; remarks?: string }
) {
  const { data } = await api.patch<ApiResponse<{ followUp: FollowUp }>>(
    `/follow-ups/${id}/reschedule`,
    prepareFollowUpPayload(payload as Partial<FollowUpFormData>)
  );
  return data.data.followUp;
}

export async function deleteFollowUp(id: string) {
  await api.delete(`/follow-ups/${id}`);
}
