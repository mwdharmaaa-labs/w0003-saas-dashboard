<script setup lang="ts">
import { useDashboard } from "@/composables/useDashboard";
import { useTheme } from "@/composables/useTheme";
import AnalyticsBreakdown from "@/features/analytics/AnalyticsBreakdown.vue";
import RevenueChart from "@/features/chart/RevenueChart.vue";
import CommandPalette from "@/features/command/CommandPalette.vue";
import AppSidebar from "@/features/layout/AppSidebar.vue";
import AppTopbar from "@/features/layout/AppTopbar.vue";
import FilterToolbar from "@/features/overview/FilterToolbar.vue";
import KpiGrid from "@/features/overview/KpiGrid.vue";
import TransactionDrawer from "@/features/transactions/TransactionDrawer.vue";
import TransactionsTable from "@/features/transactions/TransactionsTable.vue";

useTheme();
const { activeView, toastMessage } = useDashboard();
</script>

<template>
  <div class="flex min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
    <AppSidebar />

    <div class="flex min-w-0 flex-1 flex-col">
      <AppTopbar />

      <main class="mx-auto w-full max-w-[1440px] flex-1 space-y-4 p-4 sm:space-y-5 sm:p-6">
        <FilterToolbar />
        <KpiGrid />

        <template v-if="activeView === 'overview'">
          <RevenueChart />
          <TransactionsTable :limit="8" />
          <AnalyticsBreakdown />
        </template>

        <template v-else-if="activeView === 'transactions'">
          <TransactionsTable />
        </template>

        <template v-else>
          <RevenueChart />
          <AnalyticsBreakdown />
        </template>
      </main>
    </div>

    <TransactionDrawer />
    <CommandPalette />

    <Transition name="fade">
      <div
        v-if="toastMessage"
        role="status"
        class="fixed bottom-5 right-5 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--btn-bg)] px-4 py-2.5 text-xs font-medium text-[var(--btn-ink)] shadow-lg"
      >
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>
