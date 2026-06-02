'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FOLLOW_UP_TYPES } from '@/lib/constants';
import { formatLabel } from '@/lib/utils';
import type { FollowUp, FollowUpFormData } from '@/types/followUp.types';

interface FollowUpFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FollowUpFormData) => Promise<void>;
  followUp?: FollowUp | null;
  leads: { id: string; companyName: string }[];
  customers: { id: string; companyName: string }[];
  assignees: { id: string; firstName: string; lastName: string }[];
  loading?: boolean;
}

export function FollowUpFormDialog({
  open,
  onClose,
  onSubmit,
  followUp,
  leads,
  customers,
  assignees,
  loading,
}: FollowUpFormDialogProps) {
  const [linkType, setLinkType] = useState<'lead' | 'customer'>('lead');
  const [form, setForm] = useState<FollowUpFormData>({
    followUpDate: new Date().toISOString().slice(0, 16),
    followUpType: 'CALL',
    remarks: '',
  });

  useEffect(() => {
    if (followUp) {
      setLinkType(followUp.leadId ? 'lead' : 'customer');
      setForm({
        leadId: followUp.leadId ?? undefined,
        customerId: followUp.customerId ?? undefined,
        followUpDate: followUp.followUpDate.slice(0, 16),
        followUpType: followUp.followUpType,
        remarks: followUp.remarks ?? '',
        nextFollowUpDate: followUp.nextFollowUpDate?.slice(0, 16),
        assignedToId: followUp.assignedToId ?? undefined,
      });
    } else {
      setForm({
        followUpDate: new Date().toISOString().slice(0, 16),
        followUpType: 'CALL',
        remarks: '',
      });
    }
  }, [followUp, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form };
    if (linkType === 'lead') {
      payload.leadId = form.leadId;
      delete payload.customerId;
    } else {
      payload.customerId = form.customerId;
      delete payload.leadId;
    }
    await onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={followUp ? 'Edit Follow Up' : 'Schedule Follow Up'}
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!followUp && (
          <>
            <div className="space-y-2">
              <Label>Link To</Label>
              <Select value={linkType} onChange={(e) => setLinkType(e.target.value as 'lead' | 'customer')}>
                <option value="lead">Lead</option>
                <option value="customer">Customer</option>
              </Select>
            </div>
            {linkType === 'lead' ? (
              <div className="space-y-2">
                <Label>Lead *</Label>
                <Select value={form.leadId ?? ''} onChange={(e) => setForm({ ...form, leadId: e.target.value })} required>
                  <option value="">Select lead</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>{l.companyName}</option>
                  ))}
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Customer *</Label>
                <Select value={form.customerId ?? ''} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.companyName}</option>
                  ))}
                </Select>
              </div>
            )}
          </>
        )}
        <div className="space-y-2">
          <Label>Type</Label>
          <Select
            value={form.followUpType}
            onChange={(e) => setForm({ ...form, followUpType: e.target.value as FollowUpFormData['followUpType'] })}
          >
            {FOLLOW_UP_TYPES.map((t) => (
              <option key={t} value={t}>{formatLabel(t)}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Follow Up Date *</Label>
          <Input
            type="datetime-local"
            value={form.followUpDate}
            onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Next Follow Up</Label>
          <Input
            type="datetime-local"
            value={form.nextFollowUpDate ?? ''}
            onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Assigned To</Label>
          <Select
            value={form.assignedToId ?? ''}
            onChange={(e) => setForm({ ...form, assignedToId: e.target.value || undefined })}
          >
            <option value="">Default (me)</option>
            {assignees.map((u) => (
              <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Remarks</Label>
          <Textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : followUp ? 'Update' : 'Schedule'}</Button>
        </div>
      </form>
    </Modal>
  );
}
