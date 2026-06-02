'use client';

import Link from 'next/link';
import { useDashboard } from '@/hooks/use-dashboard';
import { StatCards } from '@/components/dashboard/stat-cards';
import { LeadSourcesChart } from '@/components/dashboard/lead-sources-chart';
import { PipelineChart } from '@/components/dashboard/pipeline-chart';
import { MonthlyLeadsChart } from '@/components/dashboard/monthly-leads-chart';
import { RecentActivities } from '@/components/dashboard/recent-activities';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatLabel } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { data, isLoading, isError } = useDashboard();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Sales pipeline overview and team performance</p>
      </div>

      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to load dashboard. Check API connection.
        </div>
      )}

      <StatCards stats={data?.stats} isLoading={isLoading} />

      <div className="grid gap-6 lg:grid-cols-2">
        <LeadSourcesChart data={data?.leadSources} isLoading={isLoading} />
        <PipelineChart data={data?.salesPipeline} isLoading={isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Lead Funnel</CardTitle>
            <CardDescription>Leads by pipeline stage</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[240px]" />
            ) : !data?.leadFunnel?.length ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.leadFunnel.map((s) => ({ name: formatLabel(s.status), value: s.count }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Quotation Statistics</CardTitle>
            <CardDescription>By status</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[240px]" />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {data?.quotationStatistics && (
                  <>
                    <StatBox label="Draft" value={data.quotationStatistics.draft} />
                    <StatBox label="Sent" value={data.quotationStatistics.sent} />
                    <StatBox label="Accepted" value={data.quotationStatistics.accepted} />
                    <StatBox label="Rejected" value={data.quotationStatistics.rejected} />
                    <div className="col-span-2 rounded-lg bg-muted p-3 text-center">
                      <p className="text-xs text-muted-foreground">Total Value</p>
                      <p className="text-lg font-bold">{formatCurrency(data.quotationStatistics.totalValue)}</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Monthly Revenue</CardTitle>
            <CardDescription>Accepted quotations</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[240px]" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data?.monthlyRevenue ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <MonthlyLeadsChart data={data?.monthlyLeads} isLoading={isLoading} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Customers</CardTitle>
            <CardDescription>By quotation value</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? <Skeleton className="h-32" /> : data?.topCustomers?.length ? (
              data.topCustomers.map((c) => (
                <div key={c.customerId} className="flex justify-between text-sm border-b pb-2 last:border-0">
                  <span className="font-medium">{c.companyName}</span>
                  <span className="text-muted-foreground">{formatCurrency(c.totalValue)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Sales Executives</CardTitle>
            <CardDescription>Revenue & activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? <Skeleton className="h-32" /> : data?.topSalesExecutives?.length ? (
              data.topSalesExecutives.map((e) => (
                <div key={e.userId} className="flex justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">{e.leads} leads · {e.quotations} quotes</p>
                  </div>
                  <span className="font-semibold text-primary">{formatCurrency(e.revenue)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <FollowUpList title="Overdue Follow Ups" items={data?.overdueFollowUps} variant="destructive" isLoading={isLoading} />
        <FollowUpList title="Upcoming Follow Ups" items={data?.upcomingFollowUps} isLoading={isLoading} />
      </div>

      <RecentActivities activities={data?.recentActivities} isLoading={isLoading} />
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function FollowUpList({
  title,
  items,
  variant,
  isLoading,
}: {
  title: string;
  items?: { id: string; entityName: string; followUpType: string; followUpDate: string; assignedTo: string | null }[];
  variant?: 'destructive';
  isLoading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Link href="/tasks" className="text-xs text-primary hover:underline">View all</Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading ? (
          <Skeleton className="h-24" />
        ) : !items?.length ? (
          <p className="text-sm text-muted-foreground">None</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex justify-between items-start text-sm border-b pb-2 last:border-0">
              <div>
                <p className="font-medium">{item.entityName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatLabel(item.followUpType)} · {new Date(item.followUpDate).toLocaleDateString('en-AE')}
                </p>
              </div>
              <Badge variant={variant === 'destructive' ? 'destructive' : 'secondary'}>
                {item.assignedTo ?? 'Unassigned'}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
