import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type {
  LeadConversionReport,
  LeadSourceReportRow,
  QuotationReport,
  SalesPerformanceRow,
} from '@/types/report.types';

export interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  assignedToId?: string;
  leadSource?: string;
  productCategory?: string;
}

export async function getLeadSourceReport(filters: ReportFilters) {
  const { data } = await api.get<ApiResponse<{ report: LeadSourceReportRow[] }>>(
    '/reports/lead-sources',
    { params: filters }
  );
  return data.data.report;
}

export async function getLeadConversionReport(filters: ReportFilters) {
  const { data } = await api.get<ApiResponse<{ report: LeadConversionReport }>>(
    '/reports/lead-conversion',
    { params: filters }
  );
  return data.data.report;
}

export async function getSalesPerformanceReport(filters: ReportFilters) {
  const { data } = await api.get<ApiResponse<{ report: SalesPerformanceRow[] }>>('/reports/sales-performance', {
    params: filters,
  });
  return data.data.report;
}

export async function getQuotationReport(filters: ReportFilters) {
  const { data } = await api.get<ApiResponse<{ report: QuotationReport }>>('/reports/quotations', { params: filters });
  return data.data.report;
}

export async function getFollowUpReport(filters: ReportFilters) {
  const { data } = await api.get<ApiResponse<{ report: unknown }>>('/reports/follow-ups', { params: filters });
  return data.data.report;
}
