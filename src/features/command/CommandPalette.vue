<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  Calendar,
  Download,
  Filter,
  Moon,
  ReceiptText,
  Search,
  Sun,
} from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import { useTheme } from "@/composables/useTheme";
import { formatCurrency } from "@/core/format";

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  icon: typeof Search;
  action: () => void;
}

const {
  commandOpen,
  transactions,
  setRange,
  setStatus,
  resetFilters,
  exportCsv,
  selectTransaction,
  activeView,
} = useDashboard();
const { theme, toggleTheme } = useTheme();

const query = ref("");
const activeIndex = ref(0);
const inputEl = ref<HTMLInputElement | null>(null);

const baseActions = computed<PaletteItem[]>(() => [
  {
    id: "act-theme",
    group: "Actions",
    label: theme.value === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
    meta: "Theme",
    icon: theme.value === "dark" ? Sun : Moon,
    action: () => toggleTheme(),
  },
  {
    id: "act-7d",
    group: "Actions",
    label: "Filter: Last 7 Days",
    meta: "Range",
    icon: Calendar,
    action: () => {
      setRange("7d");
      activeView.value = "overview";
    },
  },
  {
    id: "act-30d",
    group: "Actions",
    label: "Filter: Last 30 Days",
    meta: "Range",
    icon: Calendar,
    action: () => {
      setRange("30d");
      activeView.value = "overview";
    },
  },
  {
    id: "act-90d",
    group: "Actions",
    label: "Filter: Last 90 Days",
    meta: "Range",
    icon: Calendar,
    action: () => {
      setRange("90d");
      activeView.value = "overview";
    },
  },
  {
    id: "act-pending",
    group: "Actions",
    label: "Filter: Pending Transactions",
    meta: "Status",
    icon: Filter,
    action: () => setStatus("pending"),
  },
  {
    id: "act-reset",
    group: "Actions",
    label: "Reset All Filters",
    meta: "Filters",
    icon: Filter,
    action: () => resetFilters(),
  },
  {
    id: "act-export",
    group: "Actions",
    label: "Export Filtered CSV",
    meta: "Download",
    icon: Download,
    action: () => exportCsv(),
  },
]);

const results = computed<PaletteItem[]>(() => {
  const needle = query.value.trim().toLowerCase();
  const actionMatches = baseActions.value.filter(
    (item) =>
      !needle ||
      item.label.toLowerCase().includes(needle) ||
      item.meta.toLowerCase().includes(needle),
  );

  const txMatches: PaletteItem[] = transactions.value
    .filter(
      (tx) =>
        !needle ||
        tx.customer.toLowerCase().includes(needle) ||
        tx.company.toLowerCase().includes(needle) ||
        tx.invoice.toLowerCase().includes(needle),
    )
    .slice(0, needle ? 6 : 4)
    .map((tx) => ({
      id: `tx-${tx.id}`,
      group: "Transactions",
      label: `${tx.invoice} - ${tx.company}`,
      meta: formatCurrency(tx.amount),
      icon: ReceiptText,
      action: () => selectTransaction(tx),
    }));

  return [...actionMatches, ...txMatches];
});

watch(commandOpen, async (isOpen) => {
  if (isOpen) {
    query.value = "";
    activeIndex.value = 0;
    await nextTick();
    inputEl.value?.focus();
  }
});

watch(query, () => {
  activeIndex.value = 0;
});

function runItem(item: PaletteItem): void {
  item.action();
  commandOpen.value = false;
}

function handleGlobalKey(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    commandOpen.value = !commandOpen.value;
    return;
  }
  if (!commandOpen.value) return;
  if (event.key === "Escape") {
    commandOpen.value = false;
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    activeIndex.value = Math.min(results.value.length - 1, activeIndex.value + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeIndex.value = Math.max(0, activeIndex.value - 1);
  } else if (event.key === "Enter" && results.value[activeIndex.value]) {
    event.preventDefault();
    runItem(results.value[activeIndex.value]);
  }
}

onMounted(() => window.addEventListener("keydown", handleGlobalKey));
onBeforeUnmount(() => window.removeEventListener("keydown", handleGlobalKey));
</script>

<template>
  <Transition name="fade">
    <div
      v-if="commandOpen"
      class="fixed inset-0 z-50 flex items-start justify-center bg-[var(--backdrop)] px-4 pt-[12vh]"
      @click.self="commandOpen = false"
    >
      <div
        data-testid="command-palette"
        class="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl shadow-black/25"
      >
        <div class="flex items-center gap-2.5 border-b border-[var(--divider)] px-4 py-3">
          <Search class="h-4 w-4 text-[var(--ink-muted)]" />
          <input
            ref="inputEl"
            v-model="query"
            type="text"
            data-testid="command-input"
            placeholder="Type a command, date range, or invoice..."
            class="w-full bg-transparent text-sm text-[var(--ink-high)] placeholder:text-[var(--ink-muted)] outline-none"
          />
          <kbd class="rounded border border-[var(--border)] bg-[var(--surface-alt)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-muted)]">
            ESC
          </kbd>
        </div>

        <ul class="max-h-72 overflow-y-auto p-2">
          <li v-if="results.length === 0" class="px-3 py-8 text-center text-xs text-[var(--ink-muted)]">
            No matching commands or transactions.
          </li>
          <li v-for="(item, index) in results" :key="item.id">
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition"
              :class="
                index === activeIndex
                  ? 'bg-[var(--pill-bg)] text-[var(--ink-high)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
              "
              @mouseenter="activeIndex = index"
              @click="runItem(item)"
            >
              <span class="flex items-center gap-2.5">
                <component :is="item.icon" class="h-3.5 w-3.5 opacity-80" />
                <span class="font-medium">{{ item.label }}</span>
              </span>
              <span class="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {{ item.meta }}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </Transition>
</template>
