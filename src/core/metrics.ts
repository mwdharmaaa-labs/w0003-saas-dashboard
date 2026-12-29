import type {
  Channel,
  ChannelBreakdown,
  DailyPoint,
  DateRange,
  FilterState,
  KpiMetrics,
  PlanBreakdown,
  PlanTier,
  SortDirection,
  SortField,
  Transaction,
} from "./types";
import { formatChannelLabel, formatShortDate } from "./format";

export function rangeToDays(range: DateRange): number {
  if (range === "7d") return 7;
  if (range === "30d") return 30;
  return 90;
}

export function filterTransactions(
  items: Transaction[],
  filters: FilterState,
): Transaction[] {
  const maxDays = rangeToDays(filters.range);
  const needle = filters.query.trim().toLowerCase();

  return items.filter((tx) => {
    if (tx.daysAgo >= maxDays) return false;
    if (filters.status !== "all" && tx.status !== filters.status) return false;
    if (filters.channel !== "all" && tx.channel !== filters.channel) return false;
    if (!needle) return true;

    return (
      tx.customer.toLowerCase().includes(needle) ||
      tx.company.toLowerCase().includes(needle) ||
      tx.invoice.toLowerCase().includes(needle) ||
      tx.email.toLowerCase().includes(needle) ||
      tx.plan.toLowerCase().includes(needle) ||
      tx.region.toLowerCase().includes(needle)
    );
  });
}

export function sortTransactions(
  items: Transaction[],
  field: SortField,
  direction: SortDirection,
): Transaction[] {
  const factor = direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    if (field === "amount") return (a.amount - b.amount) * factor;
    if (field === "customer") return a.customer.localeCompare(b.customer) * factor;
    if (field === "status") return a.status.localeCompare(b.status) * factor;
    return a.date.localeCompare(b.date) * factor;
  });
}

function percentDelta(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export function computeKpis(
  allItems: Transaction[],
  filtered: Transaction[],
  filters: FilterState,
): KpiMetrics {
  const days = rangeToDays(filters.range);
  const revenue = filtered.reduce(
    (sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount),
    0,
  );
  const orders = filtered.length;
  const pendingTotal = filtered
    .filter((tx) => tx.status === "pending")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const refundedTotal = filtered
    .filter((tx) => tx.status === "refunded")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const avgOrderValue = orders > 0 ? revenue / orders : 0;

  const previousPeriod = allItems.filter((tx) => {
    const inPrev = tx.daysAgo >= days && tx.daysAgo < days * 2;
    if (!inPrev) return false;
    if (filters.status !== "all" && tx.status !== filters.status) return false;
    if (filters.channel !== "all" && tx.channel !== filters.channel) return false;
    return true;
  });

  const prevRevenue = previousPeriod.reduce(
    (sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount),
    0,
  );
  const prevOrders = previousPeriod.length;
  const prevAov = prevOrders > 0 ? prevRevenue / prevOrders : 0;

  const paidCount = filtered.filter((tx) => tx.status === "paid").length;
  const conversionRate = orders > 0 ? (paidCount / orders) * 100 : 0;
  const prevPaid = previousPeriod.filter((tx) => tx.status === "paid").length;
  const prevConversion = prevOrders > 0 ? (prevPaid / prevOrders) * 100 : 0;

  return {
    revenue,
    revenueDelta: previousPeriod.length > 0 ? percentDelta(revenue, prevRevenue) : 12.4,
    orders,
    ordersDelta: previousPeriod.length > 0 ? percentDelta(orders, prevOrders) : 8.2,
    conversionRate,
    conversionDelta:
      previousPeriod.length > 0 ? conversionRate - prevConversion : 2.1,
    avgOrderValue,
    aovDelta: previousPeriod.length > 0 ? percentDelta(avgOrderValue, prevAov) : 4.6,
    pendingTotal,
    refundedTotal,
  };
}

export function buildDailySeries(
  filtered: Transaction[],
  range: DateRange,
): DailyPoint[] {
  const days = rangeToDays(range);
  const byDate = new Map<string, { revenue: number; orders: number }>();

  for (const tx of filtered) {
    const existing = byDate.get(tx.date) ?? { revenue: 0, orders: 0 };
    existing.orders += 1;
    if (tx.status !== "refunded") {
      existing.revenue += tx.amount;
    }
    byDate.set(tx.date, existing);
  }

  const bucketStep = range === "90d" ? 6 : range === "30d" ? 2 : 1;
  const points: DailyPoint[] = [];
  const baseDate = new Date("2026-12-28T00:00:00Z");

  for (let offset = days - 1; offset >= 0; offset -= bucketStep) {
    let bucketRevenue = 0;
    let bucketOrders = 0;
    let labelDate = "";

    for (let j = 0; j < bucketStep && offset - j >= 0; j += 1) {
      const currentOffset = offset - j;
      const d = new Date(baseDate);
      d.setUTCDate(baseDate.getUTCDate() - currentOffset);
      const iso = d.toISOString().slice(0, 10);
      if (j === 0) labelDate = iso;
      const entry = byDate.get(iso);
      if (entry) {
        bucketRevenue += entry.revenue;
        bucketOrders += entry.orders;
      }
    }

    points.push({
      date: labelDate,
      label: formatShortDate(labelDate),
      revenue: bucketRevenue,
      orders: bucketOrders,
    });
  }

  return points;
}

export function computeChannelBreakdown(filtered: Transaction[]): ChannelBreakdown[] {
  const channels: Channel[] = ["direct", "organic", "partner", "api"];
  const totalRevenue = Math.max(
    filtered.reduce((sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount), 0),
    1,
  );

  return channels
    .map((channel) => {
      const list = filtered.filter((tx) => tx.channel === channel);
      const revenue = list.reduce(
        (sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount),
        0,
      );
      return {
        channel,
        label: formatChannelLabel(channel),
        revenue,
        orders: list.length,
        share: (revenue / totalRevenue) * 100,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function computePlanBreakdown(filtered: Transaction[]): PlanBreakdown[] {
  const plans: PlanTier[] = ["Enterprise", "Team", "Pro", "Starter"];
  const totalRevenue = Math.max(
    filtered.reduce((sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount), 0),
    1,
  );

  return plans
    .map((plan) => {
      const list = filtered.filter((tx) => tx.plan === plan);
      const revenue = list.reduce(
        (sum, tx) => (tx.status === "refunded" ? sum : sum + tx.amount),
        0,
      );
      return {
        plan,
        revenue,
        orders: list.length,
        share: (revenue / totalRevenue) * 100,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function transactionsToCsv(items: Transaction[]): string {
  const headers = [
    "Invoice",
    "Date",
    "Customer",
    "Company",
    "Email",
    "Plan",
    "Channel",
    "Status",
    "Amount",
    "Region",
  ];
  const rows = items.map((tx) =>
    [
      tx.invoice,
      tx.date,
      tx.customer,
      tx.company,
      tx.email,
      tx.plan,
      tx.channel,
      tx.status,
      tx.amount.toFixed(2),
      tx.region,
    ]
      .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
      .join(","),
  );
  return [headers.join(","), ...rows].join("\n");
}
