export interface Customer {
  id: string;
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string | null;
  address: string | null;
  trnNumber: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerFormData {
  companyName: string;
  contactPerson: string;
  mobile: string;
  email?: string;
  address?: string;
  trnNumber?: string;
  notes?: string;
}

export interface CustomerListParams {
  page?: number;
  limit?: number;
  search?: string;
}
