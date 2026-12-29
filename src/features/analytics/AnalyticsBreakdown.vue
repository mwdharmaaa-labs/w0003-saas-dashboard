<script setup lang="ts">
import { useDashboard } from "@/composables/useDashboard";
import { formatCurrency, formatPercent } from "@/core/format";

const { channelBreakdown, planBreakdown, filters, setChannel } = useDashboard();
</script>

<template>
  <section class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <article class="card-surface p-4 sm:p-5">
      <div class="mb-4">
        <h2 class="font-display text-sm font-semibold tracking-tight text-[var(--ink-high)] sm:text-base">
          By Acquisition Channel
        </h2>
        <p class="mt-0.5 text-xs text-[var(--ink-secondary)]">
          Click a row to filter the entire dashboard.
        </p>
      </div>

      <div class="space-y-3">
        <button
          v-for="row in channelBreakdown"
          :key="row.channel"
          type="button"
          class="block w-full cursor-pointer rounded-xl p-2 text-left transition hover:bg-[var(--surface-alt)]"
          :class="filters.channel === row.channel ? 'bg-[var(--surface-alt)] ring-1 ring-[var(--border-strong)]' : ''"
          @click="setChannel(filters.channel === row.channel ? 'all' : row.channel)"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-[var(--ink-high)]">{{ row.label }}</span>
            <span class="font-mono-tabular text-[var(--ink-secondary)]">
              {{ formatCurrency(row.revenue) }} ({{ formatPercent(row.share) }})
            </span>
          </div>
          <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]">
            <div
              class="h-full rounded-full bg-[var(--chart-stroke)] transition-all duration-300"
              :style="{ width: `${Math.max(row.revenue > 0 ? 4 : 0, row.share)}%` }"
            />
          </div>
        </button>
      </div>
    </article>

    <article class="card-surface p-4 sm:p-5">
      <div class="mb-4">
        <h2 class="font-display text-sm font-semibold tracking-tight text-[var(--ink-high)] sm:text-base">
          By Plan Tier
        </h2>
        <p class="mt-0.5 text-xs text-[var(--ink-secondary)]">
          Live revenue share across active tiers.
        </p>
      </div>

      <div class="space-y-3">
        <div
          v-for="row in planBreakdown"
          :key="row.plan"
          class="rounded-xl p-2"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-[var(--ink-high)]">
              {{ row.plan }}
              <span class="ml-1.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {{ row.orders }} {{ row.orders === 1 ? "order" : "orders" }}
              </span>
            </span>
            <span class="font-mono-tabular text-[var(--ink-secondary)]">
              {{ formatCurrency(row.revenue) }} ({{ formatPercent(row.share) }})
            </span>
          </div>
          <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]">
            <div
              class="h-full rounded-full bg-[var(--chart-bar)] transition-all duration-300"
              :style="{ width: `${Math.max(row.revenue > 0 ? 4 : 0, row.share)}%` }"
            />
          </div>
        </div>
      </div>
    </article>
  </section>
</template>
