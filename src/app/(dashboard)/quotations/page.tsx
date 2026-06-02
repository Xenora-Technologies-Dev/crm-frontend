'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Plus, Eye, Pencil, Download, FileText } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import * as quotationService from '@/services/quotation.service';
import { QUOTATION_STATUSES } from '@/lib/constants';
import { formatCurrency, formatLabel } from '@/lib/utils';
import type { QuotationStatus } from '@/types/quotation.types';

export default function QuotationsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['quotations', page, status],
    queryFn: () =>
      quotationService.getQuotations({
        page,
        limit: 10,
        status: (status || undefined) as QuotationStatus | undefined,
      }),
  });

  const quotations = data?.quotations ?? [];
  const totalPages = (data?.meta as { totalPages?: number })?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations"
        description="Create, manage, and export quotation PDFs"
        action={
          <Button asChild>
            <Link href="/quotations/new"><Plus className="mr-2 h-4 w-4" />Create Quotation</Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap gap-3">
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="max-w-xs">
              <option value="">All statuses</option>
              {QUOTATION_STATUSES.map((s) => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </Select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Number</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium hidden sm:table-cell">Date</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Total</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="py-3"><Skeleton className="h-8 w-full" /></td></tr>
                  ))
                ) : quotations.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No quotations found</td></tr>
                ) : (
                  quotations.map((q) => (
                    <tr key={q.id} className="border-b last:border-0">
                      <td className="py-3 pr-4 font-medium">{q.quotationNumber}</td>
                      <td className="py-3 pr-4">{q.customer.companyName}</td>
                      <td className="py-3 pr-4 hidden sm:table-cell text-muted-foreground">
                        {new Date(q.createdAt).toLocaleDateString('en-AE')}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={q.status === 'DRAFT' ? 'outline' : 'secondary'}>{formatLabel(q.status)}</Badge>
                      </td>
                      <td className="py-3 pr-4">{formatCurrency(Number(q.totalAmount))}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" asChild title="View">
                            <Link href={`/quotations/${q.id}`}><Eye className="h-4 w-4" /></Link>
                          </Button>
                          {q.status === 'DRAFT' && (
                            <Button variant="ghost" size="icon" asChild title="Edit draft">
                              <Link href={`/quotations/${q.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View PDF"
                            onClick={() => quotationService.viewQuotationPdf(q.id)}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Download PDF"
                            onClick={() => quotationService.downloadQuotationPdf(q.id, q.quotationNumber)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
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
    </div>
  );
}
