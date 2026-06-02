'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReportExportActions } from '@/components/reports/report-export-actions';
import type { SalesPerformanceRow } from '@/types/report.types';

interface SalesPerformanceReportViewProps {
  data: SalesPerformanceRow[];
}

export function SalesPerformanceReportView({ data }: SalesPerformanceReportViewProps) {
  const headers = ['Executive', 'Leads', 'Quotations', 'Revenue (AED)'];
  const rows = data.map((r) => [r.name, r.leads, r.quotations, r.revenue]);
  const excelRows = data.map((r) => ({
    Executive: r.name,
    Leads: r.leads,
    Quotations: r.quotations,
    'Revenue (AED)': r.revenue,
  }));

  return (
    <div className="space-y-4">
      <ReportExportActions title="Sales Performance" filename="sales-performance" headers={headers} rows={rows} excelRows={excelRows} />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Executive performance</CardTitle>
          <CardDescription>Leads, quotations, and accepted revenue by sales executive</CardDescription>
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">No performance data</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" allowDecimals={false} />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip formatter={(v: number, name: string) => [name === 'revenue' ? `AED ${v.toLocaleString()}` : v, name]} />
                <Legend />
                <Bar yAxisId="left" dataKey="leads" fill="#0ea5e9" name="Leads" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="quotations" fill="#8b5cf6" name="Quotations" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="revenue" fill="#22c55e" name="Revenue" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left">
              {headers.map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.userId} className="border-b">
                <td className="p-3">{r.name}</td>
                <td className="p-3">{r.leads}</td>
                <td className="p-3">{r.quotations}</td>
                <td className="p-3">AED {r.revenue.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
