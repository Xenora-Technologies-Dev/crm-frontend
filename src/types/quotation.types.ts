export type QuotationStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface QuotationItem {
  id: string;
  description: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  totalPrice: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  status: QuotationStatus;
  validUntil: string | null;
  subtotal: string;
  taxAmount: string;
  totalAmount: string;
  notes: string | null;
  customerId: string;
  projectEnquiryId: string | null;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    companyName: string;
    contactPerson: string;
    mobile: string;
    email: string | null;
  };
  projectEnquiry: {
    id: string;
    projectName: string;
  } | null;
  items: QuotationItem[];
  createdBy: { id: string; firstName: string; lastName: string; email: string };
}

export interface QuotationLineInput {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export interface QuotationFormData {
  customerId: string;
  projectEnquiryId?: string;
  validUntil?: string;
  notes?: string;
  items: QuotationLineInput[];
}

export interface QuotationListParams {
  page?: number;
  limit?: number;
  status?: QuotationStatus;
}
