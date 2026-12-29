<script setup lang="ts">
import { BarChart3, Command, LayoutDashboard, ReceiptText, X } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import type { ActiveView } from "@/core/types";

const { activeView, mobileMenuOpen, commandOpen, filteredTransactions } = useDashboard();

const navItems: { id: ActiveView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ReceiptText },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

function navigate(id: ActiveView): void {
  activeView.value = id;
  mobileMenuOpen.value = false;
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="mobileMenuOpen"
      class="fixed inset-0 z-40 bg-[var(--backdrop)] lg:hidden"
      @click="mobileMenuOpen = false"
    />
  </Transition>

  <aside
    class="fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 lg:static lg:translate-x-0"
    :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="flex h-16 items-center justify-between border-b border-[var(--divider)] px-5">
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--btn-bg)] text-[var(--btn-ink)]"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 17l5-6 4 4 7-9" />
          </svg>
        </div>
        <div class="leading-tight">
          <p class="font-display text-sm font-semibold tracking-tight text-[var(--ink-high)]">
            Monopulse
          </p>
          <p class="text-[11px] text-[var(--ink-muted)]">Revenue Ops</p>
        </div>
      </div>
      <button
        type="button"
        aria-label="Close navigation"
        class="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] lg:hidden"
        @click="mobileMenuOpen = false"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <div class="flex-1 px-3 py-4">
      <p class="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        Workspace
      </p>
      <nav class="space-y-1">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition"
          :class="
            activeView === item.id
              ? 'bg-[var(--pill-bg)] text-[var(--ink-high)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
          "
          @click="navigate(item.id)"
        >
          <span class="flex items-center gap-2.5">
            <component :is="item.icon" class="h-4 w-4" />
            <span>{{ item.label }}</span>
          </span>
          <span
            v-if="item.id === 'transactions'"
            class="rounded-md bg-[var(--surface)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-muted)] border border-[var(--border)]"
          >
            {{ filteredTransactions.length }}
          </span>
        </button>
      </nav>

      <div class="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-3">
        <p class="text-[11px] font-semibold text-[var(--ink)]">Quick command</p>
        <p class="mt-1 text-[11px] leading-4 text-[var(--ink-secondary)]">
          Jump to transactions, switch date windows, or toggle theme.
        </p>
        <button
          type="button"
          class="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          @click="commandOpen = true"
        >
          <span class="flex items-center gap-1.5">
            <Command class="h-3 w-3" />
            <span>Open palette</span>
          </span>
          <kbd class="font-mono-tabular text-[10px] text-[var(--ink-muted)]">Ctrl K</kbd>
        </button>
      </div>
    </div>

    <div class="border-t border-[var(--divider)] p-4">
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-alt)] font-mono-tabular text-[11px] font-semibold text-[var(--ink)]"
        >
          MW
        </div>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-xs font-medium text-[var(--ink)]">mwdharmaaa</p>
          <p class="truncate text-[11px] text-[var(--ink-muted)]">Live demo dataset</p>
        </div>
      </div>
    </div>
  </aside>
</template>
