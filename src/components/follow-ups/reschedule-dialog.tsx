'use client';

import { useState } from 'react';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface RescheduleDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { followUpDate: string; nextFollowUpDate?: string; remarks?: string }) => Promise<void>;
  loading?: boolean;
}

export function RescheduleDialog({ open, onClose, onSubmit, loading }: RescheduleDialogProps) {
  const [followUpDate, setFollowUpDate] = useState(new Date().toISOString().slice(0, 16));
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [remarks, setRemarks] = useState('');

  return (
    <Modal open={open} onClose={onClose} title="Reschedule Follow Up">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSubmit({
            followUpDate,
            nextFollowUpDate: nextFollowUpDate || undefined,
            remarks: remarks || undefined,
          });
        }}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label>New Date *</Label>
          <Input type="datetime-local" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>Next Follow Up</Label>
          <Input type="datetime-local" value={nextFollowUpDate} onChange={(e) => setNextFollowUpDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Remarks</Label>
          <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Reschedule'}</Button>
        </div>
      </form>
    </Modal>
  );
}
