export type ProjectEnquiryStatus =
  | 'NEW'
  | 'BOQ_REQUESTED'
  | 'QUOTATION_SENT'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type ProductCategory =
  | 'PPR_PIPES'
  | 'DRAINAGE'
  | 'GRUNDFOS_PUMPS'
  | 'VALVES'
  | 'WATER_HEATER'
  | 'WATER_TREATMENT';

export interface ProjectEnquiry {
  id: string;
  projectName: string;
  location: string | null;
  contractor: string | null;
  consultant: string | null;
  productCategory: ProductCategory;
  estimatedValue: string | null;
  status: ProjectEnquiryStatus;
  remarks: string | null;
  customerId: string | null;
  customer: {
    id: string;
    companyName: string;
    contactPerson: string;
    mobile: string;
    email: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectEnquiryFormData {
  projectName: string;
  location?: string;
  contractor?: string;
  consultant?: string;
  productCategory: ProductCategory;
  estimatedValue?: number;
  status?: ProjectEnquiryStatus;
  remarks?: string;
  customerId?: string;
}

export const PROJECT_STATUSES: ProjectEnquiryStatus[] = [
  'NEW',
  'BOQ_REQUESTED',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
];
