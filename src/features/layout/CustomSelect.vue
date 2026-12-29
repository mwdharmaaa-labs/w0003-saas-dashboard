<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { Check, ChevronDown } from "lucide-vue-next";

export interface SelectOption {
  value: string;
  label: string;
}

const props = defineProps<{
  modelValue: string;
  options: SelectOption[];
  ariaLabel: string;
  minWidth?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);

const selectedLabel = computed(
  () => props.options.find((opt) => opt.value === props.modelValue)?.label ?? "",
);

function select(value: string): void {
  emit("update:modelValue", value);
  open.value = false;
}

function handleOutside(event: MouseEvent): void {
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) {
    open.value = false;
  }
}

onMounted(() => document.addEventListener("mousedown", handleOutside));
onBeforeUnmount(() => document.removeEventListener("mousedown", handleOutside));
</script>

<template>
  <div ref="rootEl" class="relative" :style="minWidth ? { minWidth } : undefined">
    <button
      type="button"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--border-strong)]"
      @click="open = !open"
    >
      <span class="truncate">{{ selectedLabel }}</span>
      <ChevronDown
        class="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <Transition name="fade">
      <div
        v-if="open"
        role="listbox"
        class="absolute right-0 z-40 mt-1.5 w-full min-w-[160px] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1 shadow-lg shadow-black/10"
      >
        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          role="option"
          :aria-selected="opt.value === modelValue"
          class="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition"
          :class="
            opt.value === modelValue
              ? 'bg-[var(--pill-bg)] font-semibold text-[var(--ink-high)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
          "
          @click="select(opt.value)"
        >
          <span>{{ opt.label }}</span>
          <Check v-if="opt.value === modelValue" class="h-3.5 w-3.5 text-[var(--ink)]" />
        </button>
      </div>
    </Transition>
  </div>
</template>
