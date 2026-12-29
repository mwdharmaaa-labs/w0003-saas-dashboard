import { computed, reactive, ref } from "vue";
import {
  buildDailySeries,
  computeChannelBreakdown,
  computeKpis,
  computePlanBreakdown,
  filterTransactions,
  sortTransactions,
  transactionsToCsv,
} from "@/core/metrics";
import type {
  ActiveView,
  ChannelFilter,
  ChartMode,
  DateRange,
  FilterState,
  SortDirection,
  SortField,
  StatusFilter,
  Transaction,
  TransactionStatus,
} from "@/core/types";
import { createSeedTransactions } from "@/data/transactions";

const transactions = ref<Transaction[]>(createSeedTransactions());

const filters = reactive<FilterState>({
  range: "30d",
  status: "all",
  channel: "all",
  query: "",
});

const activeView = ref<ActiveView>("overview");
const chartMode = ref<ChartMode>("area");
const sortField = ref<SortField>("date");
const sortDirection = ref<SortDirection>("desc");
const selectedTransactionId = ref<string | null>(null);
const commandOpen = ref(false);
const mobileMenuOpen = ref(false);
const toastMessage = ref<string | null>(null);

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string): void {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = null;
  }, 2400);
}

const filteredTransactions = computed(() => filterTransactions(transactions.value, filters));

const sortedTransactions = computed(() =>
  sortTransactions(filteredTransactions.value, sortField.value, sortDirection.value),
);

const kpis = computed(() =>
  computeKpis(transactions.value, filteredTransactions.value, filters),
);

const dailySeries = computed(() =>
  buildDailySeries(filteredTransactions.value, filters.range),
);

const channelBreakdown = computed(() =>
  computeChannelBreakdown(filteredTransactions.value),
);

const planBreakdown = computed(() =>
  computePlanBreakdown(filteredTransactions.value),
);

const selectedTransaction = computed(
  () => transactions.value.find((tx) => tx.id === selectedTransactionId.value) ?? null,
);

const hasActiveFilters = computed(
  () =>
    filters.range !== "30d" ||
    filters.status !== "all" ||
    filters.channel !== "all" ||
    filters.query.trim().length > 0,
);

export function useDashboard() {
  function setRange(range: DateRange): void {
    filters.range = range;
  }

  function setStatus(status: StatusFilter): void {
    filters.status = status;
  }

  function setChannel(channel: ChannelFilter): void {
    filters.channel = channel;
  }

  function setQuery(query: string): void {
    filters.query = query;
  }

  function resetFilters(): void {
    filters.range = "30d";
    filters.status = "all";
    filters.channel = "all";
    filters.query = "";
    showToast("Filters reset to last 30 days");
  }

  function toggleSort(field: SortField): void {
    if (sortField.value === field) {
      sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc";
    } else {
      sortField.value = field;
      sortDirection.value = field === "customer" ? "asc" : "desc";
    }
  }

  function selectTransaction(tx: Transaction | null): void {
    selectedTransactionId.value = tx ? tx.id : null;
  }

  function updateTransactionStatus(id: string, status: TransactionStatus): void {
    const target = transactions.value.find((tx) => tx.id === id);
    if (!target || target.status === status) return;
    target.status = status;
    showToast(`${target.invoice} marked as ${status}`);
  }

  function exportCsv(): void {
    const csv = transactionsToCsv(sortedTransactions.value);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `monopulse-${filters.range}-${filters.status}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${sortedTransactions.value.length} rows to CSV`);
  }

  return {
    transactions,
    filters,
    activeView,
    chartMode,
    sortField,
    sortDirection,
    selectedTransaction,
    commandOpen,
    mobileMenuOpen,
    toastMessage,
    filteredTransactions,
    sortedTransactions,
    kpis,
    dailySeries,
    channelBreakdown,
    planBreakdown,
    hasActiveFilters,
    setRange,
    setStatus,
    setChannel,
    setQuery,
    resetFilters,
    toggleSort,
    selectTransaction,
    updateTransactionStatus,
    exportCsv,
    showToast,
  };
}
