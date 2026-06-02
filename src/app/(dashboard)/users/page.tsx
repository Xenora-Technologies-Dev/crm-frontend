'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, UserX, UserCheck, Search, KeyRound } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination } from '@/components/shared/pagination';
import { UserFormDialog } from '@/components/users/user-form-dialog';
import { Modal } from '@/components/shared/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import * as userService from '@/services/user.service';
import { USER_ROLES } from '@/lib/constants';
import { formatLabel } from '@/lib/utils';
import type { User } from '@/types';
import type { UserFormData, UserRole } from '@/types/user.types';

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search, role, activeFilter],
    queryFn: () =>
      userService.getUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: (role || undefined) as UserRole | undefined,
        isActive: activeFilter === '' ? undefined : activeFilter === 'true',
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (p: { id?: string; data: UserFormData }) =>
      p.id ? userService.updateUser(p.id, p.data) : userService.createUser(p.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setFormOpen(false);
      setEditUser(null);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (p: { id: string; active: boolean }) =>
      p.active ? userService.activateUser(p.id) : userService.deactivateUser(p.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const resetMutation = useMutation({
    mutationFn: async () => {
      if (!resetUser) return;
      await userService.resetUserPassword(resetUser.id, newPassword);
    },
    onSuccess: () => {
      setResetUser(null);
      setNewPassword('');
    },
  });

  const users = data?.users ?? [];
  const totalPages = (data?.meta as { totalPages?: number })?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Create users, assign roles, and manage access"
        action={
          <Button onClick={() => { setEditUser(null); setFormOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />Create User
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                className="pl-9"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="sm:w-44">
              <option value="">All roles</option>
              {USER_ROLES.map((r) => <option key={r} value={r}>{formatLabel(r)}</option>)}
            </Select>
            <Select value={activeFilter} onChange={(e) => { setActiveFilter(e.target.value); setPage(1); }} className="sm:w-36">
              <option value="">All status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Name</th>
                  <th className="pb-3 pr-4 font-medium hidden md:table-cell">Email</th>
                  <th className="pb-3 pr-4 font-medium">Role</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="py-3"><Skeleton className="h-8 w-full" /></td></tr>
                  ))
                ) : users.length === 0 ? (
                  <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No users found</td></tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="border-b last:border-0">
                      <td className="py-3 pr-4 font-medium">{u.firstName} {u.lastName}</td>
                      <td className="py-3 pr-4 hidden md:table-cell text-muted-foreground">{u.email}</td>
                      <td className="py-3 pr-4"><Badge variant="outline">{formatLabel(u.role)}</Badge></td>
                      <td className="py-3 pr-4">
                        <Badge variant={u.isActive ? 'secondary' : 'destructive'}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setEditUser(u); setFormOpen(true); }} title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setResetUser(u)} title="Reset password">
                            <KeyRound className="h-4 w-4" />
                          </Button>
                          {u.isActive ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleMutation.mutate({ id: u.id, active: false })}
                              title="Deactivate"
                            >
                              <UserX className="h-4 w-4 text-red-500" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleMutation.mutate({ id: u.id, active: true })}
                              title="Activate"
                            >
                              <UserCheck className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </CardContent>
      </Card>

      <UserFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditUser(null); }}
        user={editUser}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync({ id: editUser?.id, data });
        }}
      />

      <Modal open={!!resetUser} onClose={() => { setResetUser(null); setNewPassword(''); }} title="Reset password">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await resetMutation.mutateAsync();
          }}
          className="space-y-4"
        >
          <p className="text-sm text-muted-foreground">
            Set a new password for {resetUser?.firstName} {resetUser?.lastName}
          </p>
          <div className="space-y-2">
            <Label>New password</Label>
            <Input type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setResetUser(null)}>Cancel</Button>
            <Button type="submit" disabled={resetMutation.isPending}>Reset</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
