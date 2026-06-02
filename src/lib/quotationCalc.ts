import type { QuotationLineInput } from '@/types/quotation.types';

export function lineTotal(item: QuotationLineInput): number {
  return (item.quantity || 0) * (item.unitPrice || 0);
}

export function calcQuotationTotals(items: QuotationLineInput[], vatPercent: number) {
  const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const taxAmount = subtotal * (vatPercent / 100);
  return {
    subtotal,
    taxAmount,
    totalAmount: subtotal + taxAmount,
    vatPercent,
  };
}
