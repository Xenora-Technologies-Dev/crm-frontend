export interface LeadSourceReportRow {
  source: string;
  count: number;
}

export interface LeadConversionReport {
  total: number;
  won: number;
  lost: number;
  open: number;
  conversionRate: number;
}

export interface SalesPerformanceRow {
  userId: string;
  name: string;
  leads: number;
  quotations: number;
  revenue: number;
}

export interface QuotationReport {
  byStatus: { status: string; count: number; value: number }[];
  totalValue: number;
}
