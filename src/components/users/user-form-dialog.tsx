'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { USER_ROLES } from '@/lib/constants';
import { formatLabel } from '@/lib/utils';
import type { User } from '@/types';
import type { UserFormData, UserRole } from '@/types/user.types';

interface UserFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UserFormData) => Promise<void>;
  user?: User | null;
  loading?: boolean;
}

const empty: UserFormData = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  mobile: '',
  role: 'SALES_EXECUTIVE',
};

export function UserFormDialog({ open, onClose, onSubmit, user, loading }: UserFormDialogProps) {
  const [form, setForm] = useState<UserFormData>(empty);

  useEffect(() => {
    if (user) {
      setForm({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        mobile: user.mobile ?? '',
        role: user.role,
      });
    } else {
      setForm(empty);
    }
  }, [user, open]);

  return (
    <Modal open={open} onClose={onClose} title={user ? 'Edit User' : 'Create User'} className="max-w-lg">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSubmit(form);
        }}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="space-y-2 sm:col-span-2">
          <Label>Email *</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            disabled={!!user}
          />
        </div>
        {!user && (
          <div className="space-y-2 sm:col-span-2">
            <Label>Password *</Label>
            <Input
              type="password"
              minLength={8}
              value={form.password ?? ''}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
        )}
        <div className="space-y-2">
          <Label>First name *</Label>
          <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Last name *</Label>
          <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label>Mobile</Label>
          <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Role *</Label>
          <Select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
          >
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>{formatLabel(r)}</option>
            ))}
          </Select>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : user ? 'Update' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
