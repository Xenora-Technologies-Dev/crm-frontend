'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Customer, CustomerFormData } from '@/types/customer.types';

interface CustomerFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CustomerFormData) => Promise<void>;
  customer?: Customer | null;
  loading?: boolean;
}

const empty: CustomerFormData = {
  companyName: '',
  contactPerson: '',
  mobile: '',
  email: '',
  address: '',
  trnNumber: '',
  notes: '',
};

export function CustomerFormDialog({ open, onClose, onSubmit, customer, loading }: CustomerFormDialogProps) {
  const [form, setForm] = useState<CustomerFormData>(empty);

  useEffect(() => {
    if (customer) {
      setForm({
        companyName: customer.companyName,
        contactPerson: customer.contactPerson,
        mobile: customer.mobile,
        email: customer.email ?? '',
        address: customer.address ?? '',
        trnNumber: customer.trnNumber ?? '',
        notes: customer.notes ?? '',
      });
    } else setForm(empty);
  }, [customer, open]);

  return (
    <Modal open={open} onClose={onClose} title={customer ? 'Edit Customer' : 'Add Customer'} className="max-w-2xl">
      <form
        onSubmit={async (e) => { e.preventDefault(); await onSubmit(form); }}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="space-y-2 sm:col-span-2">
          <Label>Company Name *</Label>
          <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Contact Person *</Label>
          <Input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Mobile *</Label>
          <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>TRN Number</Label>
          <Input value={form.trnNumber} onChange={(e) => setForm({ ...form, trnNumber: e.target.value })} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Address</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : customer ? 'Update' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
