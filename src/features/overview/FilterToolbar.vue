<script setup lang="ts">
import { RotateCcw, Search, X } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import type { ChannelFilter, DateRange, StatusFilter } from "@/core/types";
import CustomSelect from "@/features/layout/CustomSelect.vue";

const {
  filters,
  hasActiveFilters,
  setRange,
  setStatus,
  setChannel,
  setQuery,
  resetFilters,
} = useDashboard();

const ranges: { value: DateRange; label: string }[] = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
];

const statuses: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "refunded", label: "Refunded" },
];

const channels = [
  { value: "all", label: "All Channels" },
  { value: "direct", label: "Direct Web" },
  { value: "organic", label: "Organic Search" },
  { value: "partner", label: "Partner Referral" },
  { value: "api", label: "API Checkout" },
];
</script>

<template>
  <section
    class="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between"
  >
    <div class="flex flex-wrap items-center gap-2">
      <div
        class="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-0.5"
        role="group"
        aria-label="Status filter"
      >
        <button
          v-for="item in statuses"
          :key="item.value"
          type="button"
          :data-testid="`status-${item.value}`"
          class="cursor-pointer rounded-[10px] px-3 py-1.5 text-xs font-medium transition"
          :class="
            filters.status === item.value
              ? 'bg-[var(--surface)] text-[var(--ink-high)] shadow-xs ring-1 ring-[var(--border)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
          "
          @click="setStatus(item.value)"
        >
          {{ item.label }}
        </button>
      </div>

      <CustomSelect
        :model-value="filters.range"
        :options="ranges"
        aria-label="Date range"
        min-width="140px"
        @update:model-value="(val) => setRange(val as DateRange)"
      />

      <CustomSelect
        :model-value="filters.channel"
        :options="channels"
        aria-label="Acquisition channel"
        min-width="156px"
        @update:model-value="(val) => setChannel(val as ChannelFilter)"
      />
    </div>

    <div class="flex items-center gap-2">
      <div class="relative flex-1 lg:w-56">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
        <input
          :value="filters.query"
          type="text"
          data-testid="search-input"
          placeholder="Filter customer, invoice..."
          class="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] py-2 pl-8 pr-8 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition focus:border-[var(--border-strong)] focus:bg-[var(--surface)]"
          @input="setQuery(($event.target as HTMLInputElement).value)"
        />
        <button
          v-if="filters.query"
          type="button"
          aria-label="Clear search"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
          @click="setQuery('')"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        v-if="hasActiveFilters"
        type="button"
        data-testid="reset-filters"
        class="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
        @click="resetFilters"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Reset</span>
      </button>
    </div>
  </section>
</template>
