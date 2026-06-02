export interface Activity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  details: Record<string, unknown> | null;
  createdAt: string;
  user: { id?: string; firstName: string; lastName: string; email: string };
}
