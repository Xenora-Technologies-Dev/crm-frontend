'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ActivityTimeline } from '@/components/shared/activity-timeline';
import { LeadComments } from '@/components/leads/lead-comments';
import { LeadFormDialog } from '@/components/leads/lead-form-dialog';
import * as userService from '@/services/user.service';
import type { LeadFormData } from '@/types/lead.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import * as leadService from '@/services/lead.service';
import * as activityService from '@/services/activity.service';
import { formatLabel } from '@/lib/utils';
import { LEAD_STATUSES } from '@/lib/constants';
import type { Lead } from '@/types/lead.types';

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);

  const { data: lead, isLoading } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => leadService.getLead(id),
  });

  const { data: assignees = [] } = useQuery({
    queryKey: ['assignees'],
    queryFn: userService.getAssignees,
  });

  const statusMutation = useMutation({
    mutationFn: (status: Lead['status']) => leadService.updateLeadStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lead', id] }),
  });

  const saveMutation = useMutation({
    mutationFn: (data: LeadFormData) => leadService.updateLead(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead', id] });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setFormOpen(false);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!lead) {
    return <p className="text-muted-foreground">Lead not found</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/leads"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1 min-w-0">
          <PageHeader title={lead.companyName} description="Lead details & team comments" />
        </div>
        <Badge variant="secondary">{formatLabel(lead.status)}</Badge>
        <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
          <Pencil className="mr-1 h-4 w-4" />Edit lead
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Lead information</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">Contact:</span> {lead.contactPerson}</div>
            <div><span className="text-muted-foreground">Mobile:</span> {lead.mobile}</div>
            <div><span className="text-muted-foreground">Email:</span> {lead.email ?? '—'}</div>
            <div><span className="text-muted-foreground">Source:</span> {formatLabel(lead.leadSource)}</div>
            <div><span className="text-muted-foreground">Type:</span> {formatLabel(lead.leadType)}</div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">Status:</span>
              <Select
                value={lead.status}
                onChange={(e) => statusMutation.mutate(e.target.value as Lead['status'])}
                disabled={statusMutation.isPending}
                className="h-8 w-44 text-xs"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{formatLabel(s)}</option>
                ))}
              </Select>
            </div>
            <div>
              <span className="text-muted-foreground">Assigned to:</span>{' '}
              {lead.assignedTo
                ? `${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`
                : '—'}
            </div>
            {lead.notes && (
              <div>
                <span className="text-muted-foreground">Notes:</span>
                <p className="mt-1 whitespace-pre-wrap rounded-md bg-muted/40 p-2">{lead.notes}</p>
              </div>
            )}
            <div className="text-xs text-muted-foreground pt-2 border-t">
              Created {new Date(lead.createdAt).toLocaleString('en-AE')}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Activity timeline</CardTitle></CardHeader>
          <CardContent>
            <ActivityTimeline
              queryKey={['activities', 'lead', id]}
              queryFn={() => activityService.getLeadActivities(id)}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <LeadComments leadId={id} />
        </CardContent>
      </Card>

      <LeadFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        lead={lead}
        assignees={assignees}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync(data);
        }}
      />
    </div>
  );
}
