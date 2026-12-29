<script setup lang="ts">
import { computed } from "vue";
import { ArrowDownRight, ArrowUpRight } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import { formatCurrency, formatPercent } from "@/core/format";

const { kpis, filters } = useDashboard();

const cards = computed(() => [
  {
    id: "revenue",
    label: "Net Revenue",
    value: formatCurrency(kpis.value.revenue),
    delta: kpis.value.revenueDelta,
    sub:
      filters.status === "refunded"
        ? "Excludes refunded total"
        : `Window: last ${filters.range}`,
  },
  {
    id: "orders",
    label: "Transactions",
    value: String(kpis.value.orders),
    delta: kpis.value.ordersDelta,
    sub: `Pending ${formatCurrency(kpis.value.pendingTotal)}`,
  },
  {
    id: "conversion",
    label: "Paid Rate",
    value: formatPercent(kpis.value.conversionRate),
    delta: kpis.value.conversionDelta,
    sub: `Refunded ${formatCurrency(kpis.value.refundedTotal)}`,
  },
  {
    id: "aov",
    label: "Avg. Order Value",
    value: formatCurrency(kpis.value.avgOrderValue),
    delta: kpis.value.aovDelta,
    sub: filters.channel === "all" ? "Across all channels" : `Channel: ${filters.channel}`,
  },
]);
</script>

<template>
  <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <article
      v-for="card in cards"
      :key="card.id"
      :data-testid="`kpi-${card.id}`"
      class="card-surface flex flex-col justify-between p-4 sm:p-5"
    >
      <div class="flex items-center justify-between gap-2">
        <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          {{ card.label }}
        </p>
        <span
          class="inline-flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--pill-bg)] px-2 py-0.5 font-mono-tabular text-[11px] font-medium text-[var(--pill-ink)]"
        >
          <ArrowUpRight v-if="card.delta >= 0" class="h-3 w-3" />
          <ArrowDownRight v-else class="h-3 w-3" />
          {{ formatPercent(card.delta, true) }}
        </span>
      </div>

      <p class="font-display font-mono-tabular mt-3 text-2xl font-semibold tracking-tight text-[var(--ink-high)] sm:text-3xl">
        {{ card.value }}
      </p>

      <p class="mt-2 border-t border-[var(--divider)] pt-2 text-[11px] text-[var(--ink-secondary)]">
        {{ card.sub }}
      </p>
    </article>
  </section>
</template>
