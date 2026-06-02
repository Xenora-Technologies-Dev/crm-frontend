import { api } from '@/lib/axios';
import { nullifyEmptyStrings } from '@/lib/apiPayload';
import type { ApiResponse } from '@/types';
import type {
  ProjectEnquiry,
  ProjectEnquiryFormData,
  ProjectEnquiryStatus,
} from '@/types/projectEnquiry.types';

export async function getProjectEnquiries(params: Record<string, unknown>) {
  const { data } = await api.get<ApiResponse<ProjectEnquiry[]>>('/project-enquiries', { params });
  return { enquiries: data.data, meta: data.meta };
}

export async function getProjectEnquiry(id: string) {
  const { data } = await api.get<ApiResponse<{ projectEnquiry: ProjectEnquiry }>>(
    `/project-enquiries/${id}`
  );
  return data.data.projectEnquiry;
}

function prepareProjectPayload(payload: Partial<ProjectEnquiryFormData>) {
  const body = nullifyEmptyStrings(payload as Record<string, unknown>) as Partial<ProjectEnquiryFormData>;
  if (body.estimatedValue !== undefined && Number.isNaN(body.estimatedValue)) {
    delete body.estimatedValue;
  }
  return body;
}

export async function createProjectEnquiry(payload: ProjectEnquiryFormData) {
  const { data } = await api.post<ApiResponse<{ projectEnquiry: ProjectEnquiry }>>(
    '/project-enquiries',
    prepareProjectPayload(payload)
  );
  return data.data.projectEnquiry;
}

export async function updateProjectEnquiry(id: string, payload: Partial<ProjectEnquiryFormData>) {
  const { data } = await api.patch<ApiResponse<{ projectEnquiry: ProjectEnquiry }>>(
    `/project-enquiries/${id}`,
    prepareProjectPayload(payload)
  );
  return data.data.projectEnquiry;
}

export async function updateProjectEnquiryStatus(id: string, status: ProjectEnquiryStatus) {
  const { data } = await api.patch<ApiResponse<{ projectEnquiry: ProjectEnquiry }>>(
    `/project-enquiries/${id}/status`,
    { status }
  );
  return data.data.projectEnquiry;
}

export async function deleteProjectEnquiry(id: string) {
  await api.delete(`/project-enquiries/${id}`);
}
