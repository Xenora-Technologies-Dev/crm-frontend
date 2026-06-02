export type FollowUpType = 'CALL' | 'WHATSAPP' | 'EMAIL' | 'MEETING' | 'SITE_VISIT';
export type FollowUpStatus = 'PENDING' | 'COMPLETED' | 'MISSED' | 'RESCHEDULED';

export interface FollowUpUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface FollowUp {
  id: string;
  leadId: string | null;
  customerId: string | null;
  followUpDate: string;
  followUpType: FollowUpType;
  status: FollowUpStatus;
  remarks: string | null;
  nextFollowUpDate: string | null;
  assignedToId: string | null;
  assignedTo: FollowUpUser | null;
  lead: { id: string; companyName: string; contactPerson: string; status: string } | null;
  customer: { id: string; companyName: string; contactPerson: string } | null;
  createdBy: FollowUpUser;
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpFormData {
  leadId?: string;
  customerId?: string;
  followUpDate: string;
  followUpType: FollowUpType;
  status?: FollowUpStatus;
  remarks?: string;
  nextFollowUpDate?: string;
  assignedToId?: string;
}

export interface FollowUpWidgets {
  today: { count: number; items: FollowUp[] };
  overdue: { count: number; items: FollowUp[] };
  upcoming: { count: number; items: FollowUp[] };
}
