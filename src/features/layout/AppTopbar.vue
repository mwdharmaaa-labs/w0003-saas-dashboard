<script setup lang="ts">
import { Download, Menu, Moon, Search, Sun } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import { useTheme } from "@/composables/useTheme";

const { activeView, commandOpen, mobileMenuOpen, exportCsv } = useDashboard();
const { theme, toggleTheme } = useTheme();

const titles: Record<string, string> = {
  overview: "Revenue Overview",
  transactions: "Transactions",
  analytics: "Channel & Plan Analytics",
};
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--canvas)]/90 px-4 backdrop-blur-md sm:px-6"
  >
    <div class="flex items-center gap-3 min-w-0">
      <button
        type="button"
        aria-label="Open navigation"
        class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--ink)] hover:border-[var(--border-strong)] lg:hidden"
        @click="mobileMenuOpen = true"
      >
        <Menu class="h-4 w-4" />
      </button>
      <div class="min-w-0">
        <h1 class="font-display truncate text-base font-semibold tracking-tight text-[var(--ink-high)] sm:text-lg">
          {{ titles[activeView] }}
        </h1>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        data-testid="open-command-palette"
        class="hidden cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)] sm:flex"
        @click="commandOpen = true"
      >
        <Search class="h-3.5 w-3.5" />
        <span>Search or jump...</span>
        <kbd class="ml-3 rounded border border-[var(--border)] bg-[var(--surface-alt)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-muted)]">
          Ctrl+K
        </kbd>
      </button>

      <button
        type="button"
        data-testid="export-csv"
        class="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--btn-sec-bg)] px-3 py-2 text-xs font-medium text-[var(--btn-sec-ink)] transition hover:bg-[var(--btn-sec-hover)] hover:border-[var(--border-strong)]"
        @click="exportCsv"
      >
        <Download class="h-3.5 w-3.5" />
        <span class="hidden md:inline">Export CSV</span>
      </button>

      <button
        type="button"
        data-testid="theme-toggle"
        :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        class="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--btn-bg)] px-3 py-2 text-xs font-medium text-[var(--btn-ink)] transition hover:bg-[var(--btn-hover)]"
        @click="toggleTheme($event)"
      >
        <Sun v-if="theme === 'dark'" class="h-3.5 w-3.5" />
        <Moon v-else class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">{{ theme === "dark" ? "Light" : "Dark" }}</span>
      </button>
    </div>
  </header>
</template>
