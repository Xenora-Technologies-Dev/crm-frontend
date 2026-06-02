'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search, Eye } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination } from '@/components/shared/pagination';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { CustomerFormDialog } from '@/components/customers/customer-form-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import * as customerService from '@/services/customer.service';
import type { Customer, CustomerFormData } from '@/types/customer.types';

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: () => customerService.getCustomers({ page, limit: 10, search: search || undefined }),
  });

  const saveMutation = useMutation({
    mutationFn: (p: { id?: string; data: CustomerFormData }) =>
      p.id ? customerService.updateCustomer(p.id, p.data) : customerService.createCustomer(p.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customers', 'quotation-form'] });
      queryClient.invalidateQueries({ queryKey: ['customers-list'] });
      setFormOpen(false);
      setEditCustomer(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: customerService.deleteCustomer,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['customers'] }); setDeleteId(null); },
  });

  const customers = data?.customers ?? [];
  const totalPages = (data?.meta as { totalPages?: number })?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage customer accounts and TRN details"
        action={<Button onClick={() => { setEditCustomer(null); setFormOpen(true); }}><Plus className="mr-2 h-4 w-4" />Add Customer</Button>}
      />

      <Card>
        <CardContent className="pt-6">
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search customers..." className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Company</th>
                  <th className="pb-3 pr-4 font-medium hidden md:table-cell">Contact</th>
                  <th className="pb-3 pr-4 font-medium hidden lg:table-cell">TRN</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={4} className="py-3"><Skeleton className="h-8 w-full" /></td></tr>
                )) : customers.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">No customers found</td></tr>
                ) : customers.map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">{c.companyName}</td>
                    <td className="py-3 pr-4 hidden md:table-cell">{c.contactPerson}</td>
                    <td className="py-3 pr-4 hidden lg:table-cell">{c.trnNumber ?? '—'}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/customers/${c.id}`}><Eye className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { setEditCustomer(c); setFormOpen(true); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(c.id)}>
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

      <CustomerFormDialog open={formOpen} onClose={() => { setFormOpen(false); setEditCustomer(null); }} customer={editCustomer} loading={saveMutation.isPending} onSubmit={async (data) => {
          await saveMutation.mutateAsync({ id: editCustomer?.id, data });
        }} />
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} title="Delete Customer" description="This cannot be undone." confirmLabel="Delete" destructive loading={deleteMutation.isPending} />
    </div>
  );
}
