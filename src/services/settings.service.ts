import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types';

export interface SystemSettings {
  id: string;
  companyName: string | null;
  companyAddress: string | null;
  companyEmail: string | null;
  companyPhone: string | null;
  trnNumber: string | null;
  logoUrl: string | null;
  defaultVatPercent: number;
  termsAndConditions: string | null;
  footerText: string | null;
  smtpHost: string | null;
  smtpPort: number | null;
  smtpUsername: string | null;
  smtpPassword: string | null;
}

export async function getSettings() {
  const { data } = await api.get<ApiResponse<{ settings: SystemSettings }>>('/settings');
  return data.data.settings;
}

export async function updateCompanySettings(payload: Partial<SystemSettings>) {
  const { data } = await api.patch<ApiResponse<{ settings: SystemSettings }>>('/settings/company', payload);
  return data.data.settings;
}

export async function updateQuotationSettings(payload: Partial<SystemSettings>) {
  const { data } = await api.patch<ApiResponse<{ settings: SystemSettings }>>('/settings/quotation', payload);
  return data.data.settings;
}

export async function updateEmailSettings(payload: Partial<SystemSettings>) {
  const { data } = await api.patch<ApiResponse<{ settings: SystemSettings }>>('/settings/email', payload);
  return data.data.settings;
}
