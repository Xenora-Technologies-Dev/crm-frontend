export type CrmModule =
  | 'DASHBOARD'
  | 'LEADS'
  | 'CUSTOMERS'
  | 'PROJECTS'
  | 'TASKS'
  | 'FOLLOW_UPS'
  | 'QUOTATIONS'
  | 'REPORTS'
  | 'SETTINGS'
  | 'USER_MANAGEMENT';

export const MODULE_ROUTES: Record<CrmModule, string> = {
  DASHBOARD: '/dashboard',
  LEADS: '/leads',
  CUSTOMERS: '/customers',
  PROJECTS: '/project-enquiries',
  TASKS: '/tasks',
  FOLLOW_UPS: '/tasks',
  QUOTATIONS: '/quotations',
  REPORTS: '/reports',
  SETTINGS: '/settings',
  USER_MANAGEMENT: '/users',
};
