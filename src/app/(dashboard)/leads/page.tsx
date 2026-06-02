'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Search, Eye } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination } from '@/components/shared/pagination';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LeadFormDialog } from '@/components/leads/lead-form-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import * as leadService from '@/services/lead.service';
import * as userService from '@/services/user.service';
import { formatLabel } from '@/lib/utils';
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES } from '@/lib/constants';
import type { Lead } from '@/types/lead.types';
import type { LeadFormData } from '@/types/lead.types';

export default function LeadsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [leadSource, setLeadSource] = useState('');
  const [leadType, setLeadType] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['leads', page, search, status, leadSource, leadType],
    queryFn: () =>
      leadService.getLeads({
        page,
        limit: 10,
        search: search || undefined,
        status: (status || undefined) as Lead['status'],
        leadSource: (leadSource || undefined) as Lead['leadSource'],
        leadType: (leadType || undefined) as Lead['leadType'],
      }),
  });

  const { data: assignees = [] } = useQuery({
    queryKey: ['assignees'],
    queryFn: userService.getAssignees,
  });

  const saveMutation = useMutation({
    mutationFn: (payload: { id?: string; data: LeadFormData }) =>
      payload.id ? leadService.updateLead(payload.id, payload.data) : leadService.createLead(payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setFormOpen(false);
      setEditLead(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: leadService.deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setDeleteId(null);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Lead['status'] }) =>
      leadService.updateLeadStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  });

  const leads = data?.leads ?? [];
  const meta = data?.meta as { totalPages?: number } | undefined;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description="Manage sales leads and pipeline"
        action={
          <Button onClick={() => { setEditLead(null); setFormOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                className="pl-9"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </Select>
            <Select value={leadSource} onChange={(e) => { setLeadSource(e.target.value); setPage(1); }}>
              <option value="">All Sources</option>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </Select>
            <Select value={leadType} onChange={(e) => { setLeadType(e.target.value); setPage(1); }}>
              <option value="">All Types</option>
              {LEAD_TYPES.map((t) => (
                <option key={t} value={t}>{formatLabel(t)}</option>
              ))}
            </Select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Company</th>
                  <th className="pb-3 pr-4 font-medium hidden md:table-cell">Contact</th>
                  <th className="pb-3 pr-4 font-medium hidden lg:table-cell">Mobile</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium hidden sm:table-cell">Source</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}><td colSpan={6} className="py-3"><Skeleton className="h-8 w-full" /></td></tr>
                    ))
                  : leads.length === 0
                    ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-muted-foreground">
                            No leads found
                          </td>
                        </tr>
                      )
                    : leads.map((lead) => (
                        <tr key={lead.id} className="border-b last:border-0">
                          <td className="py-3 pr-4 font-medium">{lead.companyName}</td>
                          <td className="py-3 pr-4 hidden md:table-cell">{lead.contactPerson}</td>
                          <td className="py-3 pr-4 hidden lg:table-cell">{lead.mobile}</td>
                          <td className="py-3 pr-4">
                            <Select
                              value={lead.status}
                              onChange={(e) =>
                                statusMutation.mutate({
                                  id: lead.id,
                                  status: e.target.value as Lead['status'],
                                })
                              }
                              disabled={statusMutation.isPending}
                              className="h-8 min-w-[9.5rem] max-w-[11rem] text-xs"
                              title="Quick update status"
                            >
                              {LEAD_STATUSES.map((s) => (
                                <option key={s} value={s}>{formatLabel(s)}</option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-3 pr-4 hidden sm:table-cell">{formatLabel(lead.leadSource)}</td>
                          <td className="py-3 text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon" asChild title="View details">
                                <Link href={`/leads/${lead.id}`}><Eye className="h-4 w-4" /></Link>
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => { setEditLead(lead); setFormOpen(true); }} title="Edit">
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => setDeleteId(lead.id)}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
              </tbody>
            </table>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </CardContent>
      </Card>

      <LeadFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditLead(null); }}
        lead={editLead}
        assignees={assignees}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync({ id: editLead?.id, data });
        }}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Lead"
        description="This action cannot be undone. Are you sure?"
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
