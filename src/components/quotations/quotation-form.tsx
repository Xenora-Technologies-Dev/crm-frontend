'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { QuotationItemsGrid, defaultQuotationItems } from '@/components/quotations/quotation-items-grid';
import { calcQuotationTotals } from '@/lib/quotationCalc';
import { formatCurrency } from '@/lib/utils';
import * as customerService from '@/services/customer.service';
import * as projectService from '@/services/projectEnquiry.service';
import * as settingsService from '@/services/settings.service';
import type { Quotation, QuotationFormData } from '@/types/quotation.types';

interface QuotationFormProps {
  quotation?: Quotation | null;
  loading?: boolean;
  onSubmit: (data: QuotationFormData) => Promise<void>;
  onCancel: () => void;
  readOnly?: boolean;
}

export function QuotationForm({ quotation, loading, onSubmit, onCancel, readOnly }: QuotationFormProps) {
  const [customerId, setCustomerId] = useState('');
  const [projectEnquiryId, setProjectEnquiryId] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState(defaultQuotationItems());

  const {
    data: customersData,
    isLoading: customersLoading,
    isError: customersError,
  } = useQuery({
    queryKey: ['customers', 'quotation-form'],
    queryFn: () => customerService.getCustomers({ limit: 100 }),
    staleTime: 0,
  });

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ['project-enquiries', 'quotation-form'],
    queryFn: () => projectService.getProjectEnquiries({ limit: 100 }),
    staleTime: 0,
  });

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSettings,
  });

  const vatPercent = settings?.defaultVatPercent ?? 5;
  const totals = useMemo(() => calcQuotationTotals(items, vatPercent), [items, vatPercent]);

  useEffect(() => {
    if (quotation) {
      setCustomerId(quotation.customerId);
      setProjectEnquiryId(quotation.projectEnquiryId ?? '');
      setValidUntil(quotation.validUntil ? quotation.validUntil.slice(0, 10) : '');
      setNotes(quotation.notes ?? '');
      setItems(
        quotation.items.map((i) => ({
          description: i.description,
          quantity: Number(i.quantity),
          unit: i.unit ?? 'EA',
          unitPrice: Number(i.unitPrice),
        }))
      );
    }
  }, [quotation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      customerId,
      projectEnquiryId: projectEnquiryId || undefined,
      validUntil: validUntil || undefined,
      notes: notes || undefined,
      items: items.filter((i) => i.description.trim()),
    });
  };

  const customers = customersData?.customers ?? [];
  const projects = projectsData?.enquiries ?? [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Quotation details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Customer *</Label>
            <Select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
              disabled={readOnly || customersLoading}
            >
              <option value="">
                {customersLoading
                  ? 'Loading customers...'
                  : customersError
                    ? 'Failed to load customers'
                    : customers.length === 0
                      ? 'No customers — add one in Customers first'
                      : 'Select customer'}
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </Select>
            {customersError && (
              <p className="text-xs text-red-600">Could not load customers. Check your connection and try refreshing.</p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Project (optional)</Label>
            <Select
              value={projectEnquiryId}
              onChange={(e) => setProjectEnquiryId(e.target.value)}
              disabled={readOnly || projectsLoading}
            >
              <option value="">{projectsLoading ? 'Loading projects...' : 'None'}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.projectName}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valid until</Label>
            <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} disabled={readOnly} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} disabled={readOnly} rows={3} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Line items</CardTitle></CardHeader>
        <CardContent>
          <QuotationItemsGrid items={items} onChange={setItems} disabled={readOnly} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="ml-auto max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT ({totals.vatPercent}%)</span>
              <span>{formatCurrency(totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-semibold">
              <span>Grand total</span>
              <span className="text-primary">{formatCurrency(totals.totalAmount)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {!readOnly && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={loading || !customerId}>
            {loading ? 'Saving...' : quotation ? 'Update quotation' : 'Create quotation'}
          </Button>
        </div>
      )}
    </form>
  );
}
