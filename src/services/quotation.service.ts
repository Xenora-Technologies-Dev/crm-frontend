import { api } from '@/lib/axios';
import { nullifyEmptyStrings } from '@/lib/apiPayload';
import type { ApiResponse } from '@/types';
import type {
  Quotation,
  QuotationFormData,
  QuotationListParams,
  QuotationStatus,
} from '@/types/quotation.types';

function preparePayload(payload: QuotationFormData): QuotationFormData {
  return nullifyEmptyStrings({ ...payload }) as unknown as QuotationFormData;
}

export async function getQuotations(params: QuotationListParams) {
  const { data } = await api.get<ApiResponse<Quotation[]>>('/quotations', { params });
  return { quotations: data.data, meta: data.meta };
}

export async function getQuotation(id: string) {
  const { data } = await api.get<ApiResponse<{ quotation: Quotation }>>(`/quotations/${id}`);
  return data.data.quotation;
}

export async function createQuotation(payload: QuotationFormData) {
  const { data } = await api.post<ApiResponse<{ quotation: Quotation }>>(
    '/quotations',
    preparePayload(payload)
  );
  return data.data.quotation;
}

export async function updateQuotation(id: string, payload: QuotationFormData) {
  const { data } = await api.patch<ApiResponse<{ quotation: Quotation }>>(
    `/quotations/${id}`,
    preparePayload(payload)
  );
  return data.data.quotation;
}

export async function updateQuotationStatus(id: string, status: QuotationStatus) {
  const { data } = await api.patch<ApiResponse<{ quotation: Quotation }>>(
    `/quotations/${id}/status`,
    { status }
  );
  return data.data.quotation;
}

export async function fetchQuotationPdfBlob(id: string) {
  const res = await api.get(`/quotations/${id}/pdf`, { responseType: 'blob' });
  return res.data as Blob;
}

export async function downloadQuotationPdf(id: string, filename: string) {
  const blob = await fetchQuotationPdfBlob(id);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function viewQuotationPdf(id: string) {
  const blob = await fetchQuotationPdfBlob(id);
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
