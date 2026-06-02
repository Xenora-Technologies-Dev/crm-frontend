import { getApiBaseUrl } from '@/lib/apiUrl';

export const API_URL = getApiBaseUrl();
export const APP_NAME = 'Aquasafe CRM';

export const LEAD_SOURCES = ['WEBSITE', 'WHATSAPP', 'PHONE_CALL', 'WALK_IN', 'REFERRAL'] as const;
export const LEAD_TYPES = ['CONTRACTOR', 'CONSULTANT', 'DEVELOPER', 'TRADER', 'END_USER'] as const;
export const LEAD_STATUSES = [
  'NEW',
  'FOLLOW_UP',
  'QUOTATION_REQUESTED',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
] as const;

export const FOLLOW_UP_TYPES = ['CALL', 'WHATSAPP', 'EMAIL', 'MEETING', 'SITE_VISIT'] as const;
export const FOLLOW_UP_STATUSES = ['PENDING', 'COMPLETED', 'MISSED', 'RESCHEDULED'] as const;

export const PRODUCT_CATEGORIES = [
  'PPR_PIPES',
  'DRAINAGE',
  'GRUNDFOS_PUMPS',
  'VALVES',
  'WATER_HEATER',
  'WATER_TREATMENT',
] as const;

export const QUOTATION_STATUSES = ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'] as const;

export const QUOTATION_UNITS = ['EA', 'PCS', 'SET', 'M', 'M2', 'KG', 'LTR', 'BOX'] as const;

export const USER_ROLES = ['ADMIN', 'SALES_MANAGER', 'SALES_EXECUTIVE'] as const;

export const PROJECT_STATUSES = [
  'NEW',
  'BOQ_REQUESTED',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
] as const;
