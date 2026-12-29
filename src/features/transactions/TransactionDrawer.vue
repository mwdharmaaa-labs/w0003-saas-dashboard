<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { CheckCircle2, RotateCcw, X } from "lucide-vue-next";
import { useDashboard } from "@/composables/useDashboard";
import { formatChannelLabel, formatCurrency, formatShortDate } from "@/core/format";

const { selectedTransaction, selectTransaction, updateTransactionStatus } = useDashboard();

function handleKey(event: KeyboardEvent): void {
  if (event.key === "Escape" && selectedTransaction.value) {
    selectTransaction(null);
  }
}

onMounted(() => window.addEventListener("keydown", handleKey));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKey));
</script>

<template>
  <Transition name="drawer">
    <div
      v-if="selectedTransaction"
      class="fixed inset-0 z-50 flex justify-end bg-[var(--backdrop)]"
      @click.self="selectTransaction(null)"
    >
      <aside
        data-testid="transaction-drawer"
        class="drawer-panel flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-black/25"
      >
        <div class="flex items-start justify-between border-b border-[var(--divider)] p-5">
          <div>
            <p class="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {{ selectedTransaction.invoice }}
            </p>
            <h2 class="font-display mt-1 text-lg font-semibold tracking-tight text-[var(--ink-high)]">
              {{ selectedTransaction.company }}
            </h2>
            <p class="text-xs text-[var(--ink-secondary)]">
              {{ selectedTransaction.customer }} / {{ selectedTransaction.email }}
            </p>
          </div>
          <button
            type="button"
            data-testid="close-drawer"
            aria-label="Close detail drawer"
            class="cursor-pointer rounded-xl border border-[var(--border)] p-1.5 text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            @click="selectTransaction(null)"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <div class="flex-1 space-y-5 overflow-y-auto p-5">
          <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-4">
            <p class="text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Invoice Total
            </p>
            <div class="mt-1.5 flex items-baseline justify-between gap-2">
              <p class="font-display font-mono-tabular text-3xl font-semibold text-[var(--ink-high)]">
                {{ formatCurrency(selectedTransaction.amount) }}
              </p>
              <span
                class="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--ink)]"
              >
                {{ selectedTransaction.status }}
              </span>
            </div>
          </div>

          <dl class="grid grid-cols-2 gap-3 text-xs">
            <div class="rounded-xl border border-[var(--border)] p-3">
              <dt class="text-[11px] text-[var(--ink-muted)]">Plan</dt>
              <dd class="mt-1 font-medium text-[var(--ink-high)]">{{ selectedTransaction.plan }}</dd>
            </div>
            <div class="rounded-xl border border-[var(--border)] p-3">
              <dt class="text-[11px] text-[var(--ink-muted)]">Channel</dt>
              <dd class="mt-1 font-medium text-[var(--ink-high)]">
                {{ formatChannelLabel(selectedTransaction.channel) }}
              </dd>
            </div>
            <div class="rounded-xl border border-[var(--border)] p-3">
              <dt class="text-[11px] text-[var(--ink-muted)]">Issued</dt>
              <dd class="mt-1 font-mono-tabular font-medium text-[var(--ink-high)]">
                {{ formatShortDate(selectedTransaction.date) }}
              </dd>
            </div>
            <div class="rounded-xl border border-[var(--border)] p-3">
              <dt class="text-[11px] text-[var(--ink-muted)]">Region</dt>
              <dd class="mt-1 font-medium text-[var(--ink-high)]">{{ selectedTransaction.region }}</dd>
            </div>
          </dl>

          <div>
            <h3 class="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Line Items
            </h3>
            <ul class="divide-y divide-[var(--divider)] rounded-2xl border border-[var(--border)]">
              <li
                v-for="(item, idx) in selectedTransaction.items"
                :key="idx"
                class="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p class="font-medium text-[var(--ink)]">{{ item.label }}</p>
                  <p class="text-[11px] text-[var(--ink-muted)]">
                    {{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}
                  </p>
                </div>
                <span class="font-mono-tabular font-semibold text-[var(--ink-high)]">
                  {{ formatCurrency(item.quantity * item.unitPrice) }}
                </span>
              </li>
            </ul>
          </div>

          <div class="rounded-xl border border-[var(--border)] p-3 text-xs">
            <p class="text-[11px] text-[var(--ink-muted)]">Payment Method</p>
            <p class="mt-1 font-mono-tabular font-medium text-[var(--ink)]">
              {{ selectedTransaction.paymentMethod }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 border-t border-[var(--divider)] p-4">
          <button
            v-if="selectedTransaction.status !== 'paid'"
            type="button"
            data-testid="drawer-mark-paid"
            class="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--btn-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--btn-ink)] transition hover:bg-[var(--btn-hover)]"
            @click="updateTransactionStatus(selectedTransaction.id, 'paid')"
          >
            <CheckCircle2 class="h-3.5 w-3.5" />
            Mark Paid
          </button>
          <button
            v-if="selectedTransaction.status !== 'refunded'"
            type="button"
            data-testid="drawer-mark-refunded"
            class="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--btn-sec-bg)] px-3 py-2.5 text-xs font-medium text-[var(--btn-sec-ink)] transition hover:border-[var(--border-strong)] hover:bg-[var(--btn-sec-hover)]"
            @click="updateTransactionStatus(selectedTransaction.id, 'refunded')"
          >
            <RotateCcw class="h-3.5 w-3.5" />
            Refund
          </button>
        </div>
      </aside>
    </div>
  </Transition>
</template>
