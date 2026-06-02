export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  pendingFollowUps: number;
  wonProjects: number;
  lostProjects: number;
  quotationCount: number;
  monthlyRevenue: number;
}

export interface LeadSourceStat {
  source: string;
  count: number;
}

export interface PipelineStat {
  status: string;
  count: number;
}

export interface MonthlyLeadStat {
  month: string;
  count: number;
}

export interface LeadFunnelStage {
  status: string;
  count: number;
}

export interface QuotationStatistics {
  draft: number;
  sent: number;
  accepted: number;
  rejected: number;
  totalValue: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
}

export interface TopCustomer {
  customerId: string;
  companyName: string;
  quotationCount: number;
  totalValue: number;
}

export interface TopSalesExecutive {
  userId: string;
  name: string;
  leads: number;
  quotations: number;
  revenue: number;
}

export interface FollowUpSummary {
  id: string;
  followUpDate: string;
  followUpType: string;
  status: string;
  entityName: string;
  assignedTo: string | null;
}

export interface RecentActivity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  details: Record<string, unknown>;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string };
}

export interface DashboardData {
  stats: DashboardStats;
  leadSources: LeadSourceStat[];
  salesPipeline: PipelineStat[];
  monthlyLeads: MonthlyLeadStat[];
  leadFunnel: LeadFunnelStage[];
  quotationStatistics: QuotationStatistics;
  monthlyRevenue: MonthlyRevenuePoint[];
  topCustomers: TopCustomer[];
  topSalesExecutives: TopSalesExecutive[];
  upcomingFollowUps: FollowUpSummary[];
  overdueFollowUps: FollowUpSummary[];
  recentActivities: RecentActivity[];
}
