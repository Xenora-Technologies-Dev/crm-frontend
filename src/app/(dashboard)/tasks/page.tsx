'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Check, Calendar, List, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { FollowUpFormDialog } from '@/components/follow-ups/follow-up-form-dialog';
import { RescheduleDialog } from '@/components/follow-ups/reschedule-dialog';
import { FollowUpCalendar } from '@/components/follow-ups/follow-up-calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import * as followUpService from '@/services/followUp.service';
import * as leadService from '@/services/lead.service';
import * as customerService from '@/services/customer.service';
import * as userService from '@/services/user.service';
import { formatLabel } from '@/lib/utils';
import type { FollowUp, FollowUpFormData } from '@/types/followUp.types';

export default function FollowUpsPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [filter, setFilter] = useState<'all' | 'today' | 'overdue' | 'upcoming'>('all');
  const [assignedToId, setAssignedToId] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [editFollowUp, setEditFollowUp] = useState<FollowUp | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [completeId, setCompleteId] = useState<string | null>(null);

  const { data: widgets } = useQuery({
    queryKey: ['follow-up-widgets'],
    queryFn: followUpService.getFollowUpWidgets,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['follow-ups', filter, assignedToId, view],
    queryFn: () =>
      followUpService.getFollowUps({
        limit: 100,
        assignedToId: assignedToId || undefined,
        today: filter === 'today' ? true : undefined,
        overdue: filter === 'overdue' ? true : undefined,
        upcoming: filter === 'upcoming' ? true : undefined,
      }),
  });

  const { data: assignees = [] } = useQuery({ queryKey: ['assignees'], queryFn: userService.getAssignees });
  const { data: leadsData } = useQuery({ queryKey: ['leads-list'], queryFn: () => leadService.getLeads({ limit: 100 }) });
  const { data: customersData } = useQuery({ queryKey: ['customers-list'], queryFn: () => customerService.getCustomers({ limit: 100 }) });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
    queryClient.invalidateQueries({ queryKey: ['follow-up-widgets'] });
  };

  const saveMutation = useMutation({
    mutationFn: (p: { id?: string; data: FollowUpFormData }) =>
      p.id ? followUpService.updateFollowUp(p.id, p.data) : followUpService.createFollowUp(p.data),
    onSuccess: () => { invalidate(); setFormOpen(false); setEditFollowUp(null); },
  });

  const completeMutation = useMutation({
    mutationFn: followUpService.completeFollowUp,
    onSuccess: () => { invalidate(); setCompleteId(null); },
  });

  const rescheduleMutation = useMutation({
    mutationFn: (p: { id: string; data: { followUpDate: string; nextFollowUpDate?: string; remarks?: string } }) =>
      followUpService.rescheduleFollowUp(p.id, p.data),
    onSuccess: () => { invalidate(); setRescheduleId(null); },
  });

  const followUps = data?.followUps ?? [];

  const shiftMonth = (delta: number) => {
    setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Follow Ups"
        description="Calls, WhatsApp, meetings and site visits for your pipeline"
        action={
          <div className="flex gap-2">
            <Button variant={view === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setView('list')}>
              <List className="mr-1 h-4 w-4" />List
            </Button>
            <Button variant={view === 'calendar' ? 'default' : 'outline'} size="sm" onClick={() => setView('calendar')}>
              <Calendar className="mr-1 h-4 w-4" />Calendar
            </Button>
            <Button onClick={() => { setEditFollowUp(null); setFormOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />Schedule
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <WidgetCard title="Today" count={widgets?.today.count ?? 0} onClick={() => setFilter('today')} />
        <WidgetCard title="Overdue" count={widgets?.overdue.count ?? 0} destructive onClick={() => setFilter('overdue')} />
        <WidgetCard title="Upcoming" count={widgets?.upcoming.count ?? 0} onClick={() => setFilter('upcoming')} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {(['all', 'today', 'overdue', 'upcoming'] as const).map((f) => (
          <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
            {formatLabel(f)}
          </Button>
        ))}
        <Select value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)} className="max-w-[200px]">
          <option value="">All users</option>
          {assignees.map((u) => (
            <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
          ))}
        </Select>
      </div>

      {view === 'calendar' ? (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <Button variant="outline" size="icon" onClick={() => shiftMonth(-1)}><ChevronLeft className="h-4 w-4" /></Button>
            <h3 className="font-semibold">
              {calendarMonth.toLocaleString('en-AE', { month: 'long', year: 'numeric' })}
            </h3>
            <Button variant="outline" size="icon" onClick={() => shiftMonth(1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
          <FollowUpCalendar
            followUps={followUps}
            month={calendarMonth}
            onSelect={(fu) => { setEditFollowUp(fu); setFormOpen(true); }}
          />
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6 space-y-3">
            {isLoading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : followUps.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">No follow-ups found</p>
            ) : (
              followUps.map((fu) => (
                <FollowUpRow
                  key={fu.id}
                  followUp={fu}
                  onEdit={() => { setEditFollowUp(fu); setFormOpen(true); }}
                  onComplete={() => setCompleteId(fu.id)}
                  onReschedule={() => setRescheduleId(fu.id)}
                />
              ))
            )}
          </CardContent>
        </Card>
      )}

      <FollowUpFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditFollowUp(null); }}
        followUp={editFollowUp}
        leads={leadsData?.leads ?? []}
        customers={customersData?.customers ?? []}
        assignees={assignees}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync({ id: editFollowUp?.id, data });
        }}
      />

      <RescheduleDialog
        open={!!rescheduleId}
        onClose={() => setRescheduleId(null)}
        loading={rescheduleMutation.isPending}
        onSubmit={async (data) => {
          if (rescheduleId) await rescheduleMutation.mutateAsync({ id: rescheduleId, data });
        }}
      />

      <ConfirmDialog
        open={!!completeId}
        onClose={() => setCompleteId(null)}
        onConfirm={() => completeId && completeMutation.mutate(completeId)}
        title="Complete Follow Up"
        description="Mark this follow-up as completed?"
        confirmLabel="Complete"
        loading={completeMutation.isPending}
      />
    </div>
  );
}

function WidgetCard({
  title,
  count,
  onClick,
  destructive,
}: {
  title: string;
  count: number;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={onClick}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={`text-3xl font-bold ${destructive ? 'text-red-600' : ''}`}>{count}</p>
      </CardContent>
    </Card>
  );
}

function FollowUpRow({
  followUp,
  onEdit,
  onComplete,
  onReschedule,
}: {
  followUp: FollowUp;
  onEdit: () => void;
  onComplete: () => void;
  onReschedule: () => void;
}) {
  const entity = followUp.lead?.companyName ?? followUp.customer?.companyName ?? '—';
  const overdue = followUp.status === 'PENDING' && new Date(followUp.followUpDate) < new Date();

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${overdue ? 'bg-red-500' : 'bg-primary'}`} />
        <div>
          <p className="font-medium">{entity}</p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatLabel(followUp.followUpType)} · {new Date(followUp.followUpDate).toLocaleString('en-AE')}
          </p>
          {followUp.remarks && <p className="text-sm mt-1">{followUp.remarks}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={overdue ? 'destructive' : 'secondary'}>{formatLabel(followUp.status)}</Badge>
        <Button size="sm" variant="outline" onClick={onReschedule}>Reschedule</Button>
        <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>
        {followUp.status === 'PENDING' && (
          <Button size="sm" onClick={onComplete}>
            <Check className="mr-1 h-3 w-3" />Complete
          </Button>
        )}
      </div>
    </div>
  );
}
