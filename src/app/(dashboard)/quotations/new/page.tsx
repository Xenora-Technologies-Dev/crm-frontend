'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/page-header';
import { QuotationForm } from '@/components/quotations/quotation-form';
import * as quotationService from '@/services/quotation.service';
import type { QuotationFormData } from '@/types/quotation.types';

export default function NewQuotationPage() {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: quotationService.createQuotation,
    onSuccess: (q) => router.push(`/quotations/${q.id}`),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Create Quotation" description="Add line items and save as draft" />
      <QuotationForm
        loading={mutation.isPending}
        onCancel={() => router.push('/quotations')}
        onSubmit={async (data: QuotationFormData) => {
          await mutation.mutateAsync(data);
        }}
      />
    </div>
  );
}
