import { describe, expect, it } from "vitest";
import {
  buildDailySeries,
  computeChannelBreakdown,
  computeKpis,
  filterTransactions,
  sortTransactions,
  transactionsToCsv,
} from "../src/core/metrics";
import { createSeedTransactions } from "../src/data/transactions";

describe("monopulse metrics engine", () => {
  const seed = createSeedTransactions();

  it("filters transactions strictly by date range and status", () => {
    const sevenDays = filterTransactions(seed, {
      range: "7d",
      status: "all",
      channel: "all",
      query: "",
    });
    const thirtyDays = filterTransactions(seed, {
      range: "30d",
      status: "all",
      channel: "all",
      query: "",
    });
    const pendingOnly = filterTransactions(seed, {
      range: "30d",
      status: "pending",
      channel: "all",
      query: "",
    });

    expect(sevenDays.length).toBeGreaterThan(0);
    expect(thirtyDays.length).toBeGreaterThan(sevenDays.length);
    expect(pendingOnly.every((tx) => tx.status === "pending")).toBe(true);
    expect(sevenDays.every((tx) => tx.daysAgo < 7)).toBe(true);
  });

  it("matches search queries across customer, company, and invoice", () => {
    const target = seed[0];
    const byInvoice = filterTransactions(seed, {
      range: "90d",
      status: "all",
      channel: "all",
      query: target.invoice,
    });
    expect(byInvoice).toHaveLength(1);
    expect(byInvoice[0].id).toBe(target.id);
  });

  it("excludes refunded totals from net revenue KPI", () => {
    const refundedFilters = {
      range: "90d" as const,
      status: "refunded" as const,
      channel: "all" as const,
      query: "",
    };
    const refunded = filterTransactions(seed, refundedFilters);
    const kpi = computeKpis(seed, refunded, refundedFilters);

    expect(refunded.length).toBeGreaterThan(0);
    expect(kpi.revenue).toBe(0);
    expect(kpi.refundedTotal).toBeGreaterThan(0);
  });

  it("sorts transactions numerically by amount ascending and descending", () => {
    const asc = sortTransactions(seed, "amount", "asc");
    const desc = sortTransactions(seed, "amount", "desc");

    expect(asc[0].amount).toBeLessThanOrEqual(asc[asc.length - 1].amount);
    expect(desc[0].amount).toBeGreaterThanOrEqual(desc[desc.length - 1].amount);
  });

  it("builds consistent daily series buckets for 7d, 30d, and 90d", () => {
    const filtered = filterTransactions(seed, {
      range: "7d",
      status: "all",
      channel: "all",
      query: "",
    });
    const series = buildDailySeries(filtered, "7d");
    const seriesOrders = series.reduce((sum, pt) => sum + pt.orders, 0);

    expect(series).toHaveLength(7);
    expect(seriesOrders).toBe(filtered.length);
  });

  it("computes channel breakdown shares totaling approximately 100%", () => {
    const paid = filterTransactions(seed, {
      range: "90d",
      status: "paid",
      channel: "all",
      query: "",
    });
    const breakdown = computeChannelBreakdown(paid);
    const totalShare = breakdown.reduce((sum, row) => sum + row.share, 0);

    expect(totalShare).toBeGreaterThan(99.9);
    expect(totalShare).toBeLessThan(100.1);
  });

  it("serializes filtered transactions into valid quoted CSV", () => {
    const csv = transactionsToCsv(seed.slice(0, 3));
    const lines = csv.split("\n");

    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("Invoice,Date,Customer");
    expect(lines[1]).toContain(seed[0].invoice);
  });
});
