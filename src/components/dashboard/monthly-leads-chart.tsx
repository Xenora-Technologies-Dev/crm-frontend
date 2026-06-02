'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { MonthlyLeadStat } from '@/types';

interface MonthlyLeadsChartProps {
  data?: MonthlyLeadStat[];
  isLoading?: boolean;
}

export function MonthlyLeadsChart({ data = [], isLoading }: MonthlyLeadsChartProps) {
  const chartData = data.map((d) => ({
    month: d.month,
    leads: d.count,
  }));

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-base">Monthly Leads</CardTitle>
        <CardDescription>Lead acquisition trend (last 12 months)</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
            No monthly data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="leads" stroke="hsl(199 89% 48%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
