'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LeadSourcesReport } from '@/components/reports/lead-sources-report';
import { LeadConversionReportView } from '@/components/reports/lead-conversion-report';
import { SalesPerformanceReportView } from '@/components/reports/sales-performance-report';
import { QuotationStatsReportView } from '@/components/reports/quotation-stats-report';
import * as reportService from '@/services/report.service';
import { LEAD_SOURCES } from '@/lib/constants';
import { formatLabel } from '@/lib/utils';

const REPORTS = [
  { id: 'lead-sources', label: 'Lead Sources' },
  { id: 'conversion', label: 'Lead Conversion' },
  { id: 'performance', label: 'Sales Performance' },
  { id: 'quotations', label: 'Quotation Statistics' },
] as const;

type ReportId = (typeof REPORTS)[number]['id'];

export default function ReportsPage() {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    leadSource: '',
  });
  const [activeReport, setActiveReport] = useState<ReportId>('lead-sources');

  const queryFilters = {
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    leadSource: filters.leadSource || undefined,
  };

  const { data: leadSources, isLoading: loadingSources } = useQuery({
    queryKey: ['report', 'lead-sources', queryFilters],
    queryFn: () => reportService.getLeadSourceReport(queryFilters),
    enabled: activeReport === 'lead-sources',
  });

  const { data: conversion, isLoading: loadingConversion } = useQuery({
    queryKey: ['report', 'conversion', queryFilters],
    queryFn: () => reportService.getLeadConversionReport(queryFilters),
    enabled: activeReport === 'conversion',
  });

  const { data: performance, isLoading: loadingPerformance } = useQuery({
    queryKey: ['report', 'performance', queryFilters],
    queryFn: () => reportService.getSalesPerformanceReport(queryFilters),
    enabled: activeReport === 'performance',
  });

  const { data: quotationStats, isLoading: loadingQuotations } = useQuery({
    queryKey: ['report', 'quotations', queryFilters],
    queryFn: () => reportService.getQuotationReport(queryFilters),
    enabled: activeReport === 'quotations',
  });

  const isLoading =
    (activeReport === 'lead-sources' && loadingSources) ||
    (activeReport === 'conversion' && loadingConversion) ||
    (activeReport === 'performance' && loadingPerformance) ||
    (activeReport === 'quotations' && loadingQuotations);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Analytics with charts and PDF / Excel export" />

      <Card>
        <CardHeader><CardTitle className="text-base">Filters</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>From</Label>
            <Input type="date" value={filters.dateFrom} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>To</Label>
            <Input type="date" value={filters.dateTo} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Lead source</Label>
            <Select value={filters.leadSource} onChange={(e) => setFilters({ ...filters, leadSource: e.target.value })}>
              <option value="">All</option>
              {LEAD_SOURCES.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {REPORTS.map((r) => (
          <Button key={r.id} variant={activeReport === r.id ? 'default' : 'outline'} size="sm" onClick={() => setActiveReport(r.id)}>
            {r.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-[400px] w-full" />
      ) : (
        <>
          {activeReport === 'lead-sources' && leadSources && <LeadSourcesReport data={leadSources} />}
          {activeReport === 'conversion' && conversion && <LeadConversionReportView data={conversion} />}
          {activeReport === 'performance' && performance && <SalesPerformanceReportView data={performance} />}
          {activeReport === 'quotations' && quotationStats && <QuotationStatsReportView data={quotationStats} />}
        </>
      )}
    </div>
  );
}
