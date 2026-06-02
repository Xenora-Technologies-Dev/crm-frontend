'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, LayoutGrid, Table2 } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/shared/modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import * as projectService from '@/services/projectEnquiry.service';
import { formatLabel, formatCurrency } from '@/lib/utils';
import { PRODUCT_CATEGORIES, PROJECT_STATUSES } from '@/lib/constants';
import type { ProjectEnquiry, ProjectEnquiryFormData, ProjectEnquiryStatus } from '@/types/projectEnquiry.types';

export default function ProjectEnquiriesPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['project-enquiries', categoryFilter],
    queryFn: () => projectService.getProjectEnquiries({
      limit: 100,
      productCategory: categoryFilter || undefined,
    }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProjectEnquiryStatus }) =>
      projectService.updateProjectEnquiryStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project-enquiries'] }),
  });

  const createMutation = useMutation({
    mutationFn: projectService.createProjectEnquiry,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['project-enquiries'] }); setFormOpen(false); },
  });

  const enquiries = data?.enquiries ?? [];

  const byStatus = useMemo(() => {
    const map: Record<ProjectEnquiryStatus, ProjectEnquiry[]> = {
      NEW: [], BOQ_REQUESTED: [], QUOTATION_SENT: [], NEGOTIATION: [], WON: [], LOST: [],
    };
    enquiries.forEach((e) => map[e.status]?.push(e));
    return map;
  }, [enquiries]);

  const onDrop = (status: ProjectEnquiryStatus) => {
    if (draggingId) {
      statusMutation.mutate({ id: draggingId, status });
      setDraggingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Enquiries"
        description="Track MEP project pipeline"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant={view === 'kanban' ? 'default' : 'outline'} size="sm" onClick={() => setView('kanban')}>
              <LayoutGrid className="mr-1 h-4 w-4" />Kanban
            </Button>
            <Button variant={view === 'table' ? 'default' : 'outline'} size="sm" onClick={() => setView('table')}>
              <Table2 className="mr-1 h-4 w-4" />Table
            </Button>
            <Button onClick={() => setFormOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Project</Button>
          </div>
        }
      />

      <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="max-w-xs">
        <option value="">All Categories</option>
        {PRODUCT_CATEGORIES.map((c) => (
          <option key={c} value={c}>{formatLabel(c)}</option>
        ))}
      </Select>

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PROJECT_STATUSES.map((status) => (
            <div
              key={status}
              className="min-w-[260px] flex-1 rounded-xl border bg-muted/30 p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(status)}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">{formatLabel(status)}</h3>
                <Badge variant="secondary">{byStatus[status]?.length ?? 0}</Badge>
              </div>
              <div className="space-y-2">
                {(byStatus[status] ?? []).map((item) => (
                  <Card
                    key={item.id}
                    draggable
                    onDragStart={() => setDraggingId(item.id)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <CardContent className="p-3">
                      <p className="font-medium text-sm">{item.projectName}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatLabel(item.productCategory)}</p>
                      {item.estimatedValue && (
                        <p className="text-xs font-medium mt-1">{formatCurrency(Number(item.estimatedValue))}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4">Project</th>
                  <th className="pb-3 pr-4 hidden md:table-cell">Category</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4 hidden lg:table-cell">Value</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={4} className="py-8 text-center">Loading...</td></tr>
                ) : enquiries.map((e) => (
                  <tr key={e.id} className="border-b">
                    <td className="py-3 pr-4 font-medium">{e.projectName}</td>
                    <td className="py-3 pr-4 hidden md:table-cell">{formatLabel(e.productCategory)}</td>
                    <td className="py-3 pr-4"><Badge variant="secondary">{formatLabel(e.status)}</Badge></td>
                    <td className="py-3 pr-4 hidden lg:table-cell">
                      {e.estimatedValue ? formatCurrency(Number(e.estimatedValue)) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <ProjectFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        loading={createMutation.isPending}
        onSubmit={async (data) => {
          await createMutation.mutateAsync(data);
        }}
      />
    </div>
  );
}

function ProjectFormModal({
  open,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (d: ProjectEnquiryFormData) => Promise<void>;
  loading?: boolean;
}) {
  const [form, setForm] = useState<ProjectEnquiryFormData>({
    projectName: '',
    productCategory: 'PPR_PIPES',
    location: '',
    contractor: '',
    consultant: '',
    remarks: '',
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Project Enquiry" className="max-w-lg">
      <form
        onSubmit={async (e) => { e.preventDefault(); await onSubmit(form); }}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label>Project Name *</Label>
          <Input value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Category *</Label>
          <Select value={form.productCategory} onChange={(e) => setForm({ ...form, productCategory: e.target.value as ProjectEnquiryFormData['productCategory'] })}>
            {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{formatLabel(c)}</option>)}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Estimated Value (AED)</Label>
          <Input type="number" min={0} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} />
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
