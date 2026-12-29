<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import { formatChannelLabel, formatCurrency, formatShortDate } from "@/core/format";
import type { SortField } from "@/core/types";

const props = defineProps<{
  limit?: number;
}>();

const { sortedTransactions, sortField, sortDirection, toggleSort, selectTransaction } =
  useDashboard();

const columns: { field: SortField; label: string; align?: string }[] = [
  { field: "customer", label: "Customer" },
  { field: "status", label: "Status" },
  { field: "date", label: "Date" },
  { field: "amount", label: "Amount", align: "text-right" },
];

function badgeClass(status: string): string {
  if (status === "paid") {
    return "bg-[var(--btn-bg)] text-[var(--btn-ink)] border-[var(--btn-bg)]";
  }
  if (status === "pending") {
    return "bg-[var(--pill-bg)] text-[var(--ink)] border-[var(--border-strong)]";
  }
  return "bg-transparent text-[var(--ink-muted)] border-[var(--border)] line-through";
}
</script>

<template>
  <section class="card-surface overflow-hidden">
    <div class="flex items-center justify-between border-b border-[var(--divider)] px-4 py-3.5 sm:px-5">
      <div>
        <h2 class="font-display text-sm font-semibold tracking-tight text-[var(--ink-high)] sm:text-base">
          Transactions
        </h2>
        <p class="mt-0.5 text-xs text-[var(--ink-secondary)]">
          Showing {{ props.limit ? Math.min(props.limit, sortedTransactions.length) : sortedTransactions.length }} of
          {{ sortedTransactions.length }} matched rows. Click any row for breakdown.
        </p>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[640px] border-collapse text-left text-xs">
        <thead>
          <tr class="border-b border-[var(--divider)] bg-[var(--surface-alt)]/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <th class="px-4 py-2.5 sm:px-5">Invoice</th>
            <th
              v-for="col in columns"
              :key="col.field"
              class="px-4 py-2.5"
              :class="col.align"
            >
              <button
                type="button"
                :data-testid="`sort-${col.field}`"
                class="inline-flex cursor-pointer items-center gap-1 transition hover:text-[var(--ink)]"
                @click="toggleSort(col.field)"
              >
                <span>{{ col.label }}</span>
                <ArrowUp
                  v-if="sortField === col.field && sortDirection === 'asc'"
                  class="h-3 w-3 text-[var(--ink)]"
                />
                <ArrowDown
                  v-else-if="sortField === col.field && sortDirection === 'desc'"
                  class="h-3 w-3 text-[var(--ink)]"
                />
                <ArrowUpDown v-else class="h-3 w-3 opacity-40" />
              </button>
            </th>
            <th class="hidden px-4 py-2.5 md:table-cell">Channel</th>
          </tr>
        </thead>

        <tbody v-if="sortedTransactions.length > 0" class="divide-y divide-[var(--divider)]">
          <tr
            v-for="tx in props.limit ? sortedTransactions.slice(0, props.limit) : sortedTransactions"
            :key="tx.id"
            :data-testid="`tx-row-${tx.id}`"
            class="cursor-pointer transition hover:bg-[var(--surface-alt)]"
            @click="selectTransaction(tx)"
          >
            <td class="px-4 py-3 font-mono-tabular font-medium text-[var(--ink)] sm:px-5">
              {{ tx.invoice }}
            </td>
            <td class="px-4 py-3">
              <p class="font-medium text-[var(--ink-high)]">{{ tx.customer }}</p>
              <p class="text-[11px] text-[var(--ink-muted)]">{{ tx.company }} / {{ tx.plan }}</p>
            </td>
            <td class="px-4 py-3">
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize"
                :class="badgeClass(tx.status)"
              >
                {{ tx.status }}
              </span>
            </td>
            <td class="px-4 py-3 font-mono-tabular text-[var(--ink-secondary)]">
              {{ formatShortDate(tx.date) }}
            </td>
            <td class="px-4 py-3 text-right font-mono-tabular font-semibold text-[var(--ink-high)]">
              {{ formatCurrency(tx.amount) }}
            </td>
            <td class="hidden px-4 py-3 text-[var(--ink-secondary)] md:table-cell">
              {{ formatChannelLabel(tx.channel) }}
            </td>
          </tr>
        </tbody>

        <tbody v-else>
          <tr>
            <td colspan="6" class="px-5 py-12 text-center">
              <p class="text-sm font-medium text-[var(--ink)]">No matching transactions</p>
              <p class="mt-1 text-xs text-[var(--ink-muted)]">
                Adjust the date range, status filter, or search query.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
