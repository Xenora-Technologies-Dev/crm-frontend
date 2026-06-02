'use client';

import { Users, Clock, Trophy, FileText, Banknote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import type { DashboardStats } from '@/types';

interface StatCardsProps {
  stats?: DashboardStats;
  isLoading?: boolean;
}

const cards = [
  { key: 'totalLeads' as const, label: 'Total Leads', icon: Users, color: 'text-blue-600' },
  { key: 'pendingFollowUps' as const, label: 'Pending Follow Ups', icon: Clock, color: 'text-amber-600' },
  { key: 'wonProjects' as const, label: 'Won Projects', icon: Trophy, color: 'text-emerald-600' },
  { key: 'quotationCount' as const, label: 'Quotation Count', icon: FileText, color: 'text-violet-600' },
  { key: 'monthlyRevenue' as const, label: 'Revenue', icon: Banknote, color: 'text-cyan-600', format: 'currency' },
];

export function StatCards({ stats, isLoading }: StatCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = stats?.[card.key];
        const display =
          card.format === 'currency' && typeof value === 'number'
            ? formatCurrency(value)
            : value?.toLocaleString() ?? '—';

        return (
          <Card key={card.key} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="text-2xl font-bold">{display}</div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
