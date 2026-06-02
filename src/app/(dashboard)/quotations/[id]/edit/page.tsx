'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { QuotationForm } from '@/components/quotations/quotation-form';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import * as quotationService from '@/services/quotation.service';
import type { QuotationFormData } from '@/types/quotation.types';

export default function EditQuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const { data: quotation, isLoading } = useQuery({
    queryKey: ['quotation', id],
    queryFn: () => quotationService.getQuotation(id),
  });

  const mutation = useMutation({
    mutationFn: (data: QuotationFormData) => quotationService.updateQuotation(id, data),
    onSuccess: () => router.push(`/quotations/${id}`),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  if (!quotation) {
    return <p className="text-muted-foreground">Quotation not found</p>;
  }

  if (quotation.status !== 'DRAFT') {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Only draft quotations can be edited.</p>
        <Button asChild variant="outline">
          <Link href={`/quotations/${id}`}>Back to quotation</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/quotations/${id}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <PageHeader title={`Edit ${quotation.quotationNumber}`} description="Update draft quotation" />
      </div>
      <QuotationForm
        quotation={quotation}
        loading={mutation.isPending}
        onCancel={() => router.push(`/quotations/${id}`)}
        onSubmit={async (data) => {
          await mutation.mutateAsync(data);
        }}
      />
    </div>
  );
}
