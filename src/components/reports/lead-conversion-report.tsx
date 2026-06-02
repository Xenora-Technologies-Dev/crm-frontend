'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReportExportActions } from '@/components/reports/report-export-actions';
import { formatLabel } from '@/lib/utils';
import type { LeadConversionReport } from '@/types/report.types';

interface LeadConversionReportViewProps {
  data: LeadConversionReport;
}

export function LeadConversionReportView({ data }: LeadConversionReportViewProps) {
  const funnel = [
    { stage: 'Total', value: data.total },
    { stage: 'Open', value: data.open },
    { stage: 'Won', value: data.won },
    { stage: 'Lost', value: data.lost },
  ];

  const headers = ['Metric', 'Value'];
  const rows: (string | number)[][] = [
    ['Total leads', data.total],
    ['Open', data.open],
    ['Won', data.won],
    ['Lost', data.lost],
    ['Conversion rate (%)', data.conversionRate],
  ];
  const excelRows = rows.map(([Metric, Value]) => ({ Metric: String(Metric), Value }));

  return (
    <div className="space-y-4">
      <ReportExportActions title="Lead Conversion Report" filename="lead-conversion" headers={headers} rows={rows} excelRows={excelRows} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {Object.entries(data).map(([k, v]) => (
          <Card key={k}>
            <CardContent className="pt-6 text-center">
              <p className="text-xs text-muted-foreground">{formatLabel(k)}</p>
              <p className="text-2xl font-bold">{String(v)}{k === 'conversionRate' ? '%' : ''}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline funnel</CardTitle>
            <CardDescription>Lead outcomes overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={funnel}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="stage" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Conversion trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={funnel}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="stage" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
