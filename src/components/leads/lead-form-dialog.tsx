'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES } from '@/lib/constants';
import { formatLabel } from '@/lib/utils';
import type { Lead, LeadFormData } from '@/types/lead.types';
import type { User } from '@/types';

interface LeadFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LeadFormData) => Promise<void>;
  lead?: Lead | null;
  assignees: Pick<User, 'id' | 'firstName' | 'lastName'>[];
  loading?: boolean;
}

const empty: LeadFormData = {
  companyName: '',
  contactPerson: '',
  mobile: '',
  email: '',
  leadSource: 'WEBSITE',
  leadType: 'CONTRACTOR',
  status: 'NEW',
  notes: '',
};

export function LeadFormDialog({
  open,
  onClose,
  onSubmit,
  lead,
  assignees,
  loading,
}: LeadFormDialogProps) {
  const [form, setForm] = useState<LeadFormData>(empty);

  useEffect(() => {
    if (lead) {
      setForm({
        companyName: lead.companyName,
        contactPerson: lead.contactPerson,
        mobile: lead.mobile,
        email: lead.email ?? '',
        leadSource: lead.leadSource,
        leadType: lead.leadType,
        status: lead.status,
        notes: lead.notes ?? '',
        assignedToId: lead.assignedToId ?? undefined,
      });
    } else {
      setForm(empty);
    }
  }, [lead, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lead ? 'Edit Lead' : 'Add Lead'}
      description={lead ? 'Update lead information' : 'Create a new sales lead'}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Company Name *</Label>
          <Input
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Contact Person *</Label>
          <Input
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Mobile *</Label>
          <Input
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Email</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Lead Source</Label>
          <Select
            value={form.leadSource}
            onChange={(e) => setForm({ ...form, leadSource: e.target.value as LeadFormData['leadSource'] })}
          >
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Lead Type</Label>
          <Select
            value={form.leadType}
            onChange={(e) => setForm({ ...form, leadType: e.target.value as LeadFormData['leadType'] })}
          >
            {LEAD_TYPES.map((t) => (
              <option key={t} value={t}>
                {formatLabel(t)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as LeadFormData['status'] })}
          >
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Assigned To</Label>
          <Select
            value={form.assignedToId ?? ''}
            onChange={(e) => setForm({ ...form, assignedToId: e.target.value || undefined })}
          >
            <option value="">Unassigned</option>
            {assignees.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.lastName}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : lead ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
