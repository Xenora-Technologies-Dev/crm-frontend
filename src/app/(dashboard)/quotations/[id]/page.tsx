'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, FileText, Pencil, Send } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { QuotationForm } from '@/components/quotations/quotation-form';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import * as quotationService from '@/services/quotation.service';
import { QUOTATION_STATUSES } from '@/lib/constants';
import { formatCurrency, formatLabel } from '@/lib/utils';
import type { QuotationStatus } from '@/types/quotation.types';

export default function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: quotation, isLoading } = useQuery({
    queryKey: ['quotation', id],
    queryFn: () => quotationService.getQuotation(id),
  });

  const statusMutation = useMutation({
    mutationFn: (status: QuotationStatus) => quotationService.updateQuotationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quotation', id] }),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!quotation) return <p className="text-muted-foreground">Quotation not found</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/quotations"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1 min-w-0">
          <PageHeader
            title={quotation.quotationNumber}
            description={`${quotation.customer.companyName} · Created ${new Date(quotation.createdAt).toLocaleDateString('en-AE')}`}
          />
        </div>
        <Badge variant="secondary" className="mt-1">{formatLabel(quotation.status)}</Badge>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-2 pt-6">
          {quotation.status === 'DRAFT' && (
            <Button asChild size="sm">
              <Link href={`/quotations/${id}/edit`}><Pencil className="mr-1 h-4 w-4" />Edit draft</Link>
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => quotationService.viewQuotationPdf(id)}>
            <FileText className="mr-1 h-4 w-4" />View PDF
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => quotationService.downloadQuotationPdf(id, quotation.quotationNumber)}
          >
            <Download className="mr-1 h-4 w-4" />Download PDF
          </Button>
          {quotation.status === 'DRAFT' && (
            <Button
              size="sm"
              onClick={() => statusMutation.mutate('SENT')}
              disabled={statusMutation.isPending}
            >
              <Send className="mr-1 h-4 w-4" />Mark as sent
            </Button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Status</span>
            <Select
              value={quotation.status}
              onChange={(e) => statusMutation.mutate(e.target.value as QuotationStatus)}
              disabled={statusMutation.isPending}
              className="w-40"
            >
              {QUOTATION_STATUSES.map((s) => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Subtotal</p>
            <p className="text-xl font-semibold">{formatCurrency(Number(quotation.subtotal))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">VAT</p>
            <p className="text-xl font-semibold">{formatCurrency(Number(quotation.taxAmount))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Grand total</p>
            <p className="text-xl font-semibold text-primary">{formatCurrency(Number(quotation.totalAmount))}</p>
          </CardContent>
        </Card>
      </div>

      <QuotationForm quotation={quotation} readOnly onSubmit={async () => {}} onCancel={() => {}} />
    </div>
  );
}
