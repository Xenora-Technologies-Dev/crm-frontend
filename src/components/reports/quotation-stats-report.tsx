'use client';

import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReportExportActions } from '@/components/reports/report-export-actions';
import { formatCurrency, formatLabel } from '@/lib/utils';
import type { QuotationReport } from '@/types/report.types';

const COLORS = ['#94a3b8', '#0ea5e9', '#22c55e', '#ef4444', '#f59e0b'];

interface QuotationStatsReportViewProps {
  data: QuotationReport;
}

export function QuotationStatsReportView({ data }: QuotationStatsReportViewProps) {
  const chartData = data.byStatus.map((d) => ({
    name: formatLabel(d.status),
    count: d.count,
    value: d.value,
    status: d.status,
  }));

  const headers = ['Status', 'Count', 'Value (AED)'];
  const rows = chartData.map((d) => [d.name, d.count, d.value]);
  const excelRows = [
    ...chartData.map((d) => ({ Status: d.name, Count: d.count, 'Value (AED)': d.value })),
    { Status: 'Total', Count: '', 'Value (AED)': data.totalValue },
  ];

  return (
    <div className="space-y-4">
      <ReportExportActions title="Quotation Statistics" filename="quotation-statistics" headers={headers} rows={rows} excelRows={excelRows} />
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Total quotation value</p>
          <p className="text-3xl font-bold text-primary">{formatCurrency(data.totalValue)}</p>
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">By status (count)</CardTitle>
            <CardDescription>Number of quotations per status</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No quotation data</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Value by status</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
