export type DateRange = "7d" | "30d" | "90d";

export type TransactionStatus = "paid" | "pending" | "refunded";

export type StatusFilter = "all" | TransactionStatus;

export type Channel = "direct" | "organic" | "partner" | "api";

export type ChannelFilter = "all" | Channel;

export type PlanTier = "Starter" | "Pro" | "Team" | "Enterprise";

export type ActiveView = "overview" | "transactions" | "analytics";

export type ChartMode = "area" | "bar";

export type SortField = "date" | "amount" | "customer" | "status";

export type SortDirection = "asc" | "desc";

export interface LineItem {
  label: string;
  quantity: number;
  unitPrice: number;
}

export interface Transaction {
  id: string;
  invoice: string;
  customer: string;
  email: string;
  company: string;
  plan: PlanTier;
  channel: Channel;
  status: TransactionStatus;
  amount: number;
  daysAgo: number;
  date: string;
  region: string;
  paymentMethod: string;
  items: LineItem[];
}

export interface FilterState {
  range: DateRange;
  status: StatusFilter;
  channel: ChannelFilter;
  query: string;
}

export interface KpiMetrics {
  revenue: number;
  revenueDelta: number;
  orders: number;
  ordersDelta: number;
  conversionRate: number;
  conversionDelta: number;
  avgOrderValue: number;
  aovDelta: number;
  pendingTotal: number;
  refundedTotal: number;
}

export interface DailyPoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface ChannelBreakdown {
  channel: Channel;
  label: string;
  revenue: number;
  orders: number;
  share: number;
}

export interface PlanBreakdown {
  plan: PlanTier;
  revenue: number;
  orders: number;
  share: number;
}
