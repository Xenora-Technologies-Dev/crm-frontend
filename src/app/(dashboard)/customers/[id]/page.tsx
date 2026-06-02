'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ActivityTimeline } from '@/components/shared/activity-timeline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import * as customerService from '@/services/customer.service';
import * as activityService from '@/services/activity.service';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => customerService.getCustomer(id),
  });

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /></div>;
  }

  if (!customer) {
    return <p>Customer not found</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/customers"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <PageHeader title={customer.companyName} description="Customer details & activity" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">Contact:</span> {customer.contactPerson}</div>
            <div><span className="text-muted-foreground">Mobile:</span> {customer.mobile}</div>
            <div><span className="text-muted-foreground">Email:</span> {customer.email ?? '—'}</div>
            <div><span className="text-muted-foreground">TRN:</span> {customer.trnNumber ?? '—'}</div>
            <div><span className="text-muted-foreground">Address:</span> {customer.address ?? '—'}</div>
            {customer.notes && <div><span className="text-muted-foreground">Notes:</span> {customer.notes}</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            <ActivityTimeline
              queryKey={['activities', 'customer', id]}
              queryFn={() => activityService.getCustomerActivities(id)}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
