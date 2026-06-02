import { api } from '@/lib/axios';
import { nullifyEmptyStrings } from '@/lib/apiPayload';
import type { ApiResponse } from '@/types';
import type { Customer, CustomerFormData, CustomerListParams } from '@/types/customer.types';

function prepareCustomerPayload(payload: Partial<CustomerFormData>) {
  return nullifyEmptyStrings(payload as Record<string, unknown>) as Partial<CustomerFormData>;
}

export async function getCustomers(params: CustomerListParams) {
  const { data } = await api.get<ApiResponse<Customer[]>>('/customers', { params });
  return { customers: data.data, meta: data.meta };
}

export async function getCustomer(id: string) {
  const { data } = await api.get<ApiResponse<{ customer: Customer }>>(`/customers/${id}`);
  return data.data.customer;
}

export async function createCustomer(payload: CustomerFormData) {
  const { data } = await api.post<ApiResponse<{ customer: Customer }>>(
    '/customers',
    prepareCustomerPayload(payload)
  );
  return data.data.customer;
}

export async function updateCustomer(id: string, payload: Partial<CustomerFormData>) {
  const { data } = await api.patch<ApiResponse<{ customer: Customer }>>(
    `/customers/${id}`,
    prepareCustomerPayload(payload)
  );
  return data.data.customer;
}

export async function deleteCustomer(id: string) {
  await api.delete(`/customers/${id}`);
}
