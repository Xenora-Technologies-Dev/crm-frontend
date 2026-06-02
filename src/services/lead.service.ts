import { api } from '@/lib/axios';
import { nullifyEmptyStrings } from '@/lib/apiPayload';
import type { ApiResponse } from '@/types';
import type { Lead, LeadFormData, LeadListParams } from '@/types/lead.types';
import type { LeadComment } from '@/types/leadComment.types';

function prepareLeadPayload(payload: Partial<LeadFormData>) {
  return nullifyEmptyStrings(payload as Record<string, unknown>) as Partial<LeadFormData>;
}

export async function getLeads(params: LeadListParams) {
  const { data } = await api.get<ApiResponse<Lead[]>>('/leads', { params });
  return { leads: data.data, meta: data.meta };
}

export async function getLead(id: string) {
  const { data } = await api.get<ApiResponse<{ lead: Lead }>>(`/leads/${id}`);
  return data.data.lead;
}

export async function createLead(payload: LeadFormData) {
  const { data } = await api.post<ApiResponse<{ lead: Lead }>>('/leads', prepareLeadPayload(payload));
  return data.data.lead;
}

export async function updateLead(id: string, payload: Partial<LeadFormData>) {
  const { data } = await api.patch<ApiResponse<{ lead: Lead }>>(`/leads/${id}`, prepareLeadPayload(payload));
  return data.data.lead;
}

export async function updateLeadStatus(id: string, status: Lead['status']) {
  return updateLead(id, { status });
}

export async function getLeadComments(leadId: string) {
  const { data } = await api.get<ApiResponse<{ comments: LeadComment[] }>>(`/leads/${leadId}/comments`);
  return data.data.comments;
}

export async function addLeadComment(leadId: string, body: string) {
  const { data } = await api.post<ApiResponse<{ comment: LeadComment }>>(`/leads/${leadId}/comments`, { body });
  return data.data.comment;
}

export async function deleteLead(id: string) {
  await api.delete(`/leads/${id}`);
}
