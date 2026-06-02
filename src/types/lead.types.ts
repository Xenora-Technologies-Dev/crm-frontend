export type LeadStatus =
  | 'NEW'
  | 'FOLLOW_UP'
  | 'QUOTATION_REQUESTED'
  | 'QUOTATION_SENT'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type LeadSource = 'WEBSITE' | 'WHATSAPP' | 'PHONE_CALL' | 'WALK_IN' | 'REFERRAL';
export type LeadType = 'CONTRACTOR' | 'CONSULTANT' | 'DEVELOPER' | 'TRADER' | 'END_USER';

export interface LeadUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export interface Lead {
  id: string;
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string | null;
  leadSource: LeadSource;
  leadType: LeadType;
  status: LeadStatus;
  notes: string | null;
  assignedToId: string | null;
  assignedTo: LeadUser | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadFormData {
  companyName: string;
  contactPerson: string;
  mobile: string;
  email?: string;
  leadSource: LeadSource;
  leadType: LeadType;
  status?: LeadStatus;
  notes?: string;
  assignedToId?: string;
}

export interface LeadListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: LeadStatus;
  leadSource?: LeadSource;
  leadType?: LeadType;
  assignedToId?: string;
}
