<script setup lang="ts">
import { computed, ref } from "vue";
import { useDashboard } from "@/composables/useDashboard";
import { formatCompactCurrency, formatCurrency } from "@/core/format";

const { dailySeries, chartMode, filters, kpis } = useDashboard();

const width = 760;
const height = 250;
const padLeft = 52;
const padRight = 18;
const padTop = 18;
const padBottom = 34;

const plotWidth = width - padLeft - padRight;
const plotHeight = height - padTop - padBottom;

const hoveredIndex = ref<number | null>(null);

const maxRevenue = computed(() => {
  const maxVal = Math.max(...dailySeries.value.map((p) => p.revenue), 0);
  if (maxVal <= 0) return 1000;
  return Math.ceil(maxVal / 500) * 500;
});

const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((ratio) => maxRevenue.value * ratio));

const coordinates = computed(() => {
  const count = dailySeries.value.length;
  if (count === 0) return [];
  return dailySeries.value.map((point, index) => {
    const x =
      count === 1
        ? padLeft + plotWidth / 2
        : padLeft + (index / (count - 1)) * plotWidth;
    const y = padTop + plotHeight - (point.revenue / maxRevenue.value) * plotHeight;
    return { ...point, x, y, index };
  });
});

const linePath = computed(() => {
  const pts = coordinates.value;
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  return pts.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    const prev = pts[idx - 1];
    const cx = ((prev.x + pt.x) / 2).toFixed(1);
    return `${acc} C ${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, "");
});

const areaPath = computed(() => {
  const pts = coordinates.value;
  if (pts.length === 0) return "";
  const bottom = padTop + plotHeight;
  return `${linePath.value} L ${pts[pts.length - 1].x.toFixed(1)} ${bottom} L ${pts[0].x.toFixed(1)} ${bottom} Z`;
});

const barWidth = computed(() => {
  const count = Math.max(dailySeries.value.length, 1);
  return Math.max(8, Math.min(28, (plotWidth / count) * 0.62));
});

const activePoint = computed(() => {
  if (hoveredIndex.value === null) return null;
  return coordinates.value[hoveredIndex.value] ?? null;
});
</script>

<template>
  <section class="card-surface p-4 sm:p-5">
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="font-display text-sm font-semibold tracking-tight text-[var(--ink-high)] sm:text-base">
          Revenue Trend
        </h2>
        <p class="mt-0.5 text-xs text-[var(--ink-secondary)]">
          {{ formatCurrency(kpis.revenue) }} across {{ dailySeries.length }} buckets ({{ filters.range }}, {{ filters.status }})
        </p>
      </div>

      <div class="inline-flex self-start rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
        <button
          type="button"
          data-testid="chart-mode-area"
          class="cursor-pointer rounded-[10px] px-3 py-1 text-xs font-medium transition"
          :class="
            chartMode === 'area'
              ? 'bg-[var(--surface)] text-[var(--ink-high)] ring-1 ring-[var(--border)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
          "
          @click="chartMode = 'area'"
        >
          Area
        </button>
        <button
          type="button"
          data-testid="chart-mode-bar"
          class="cursor-pointer rounded-[10px] px-3 py-1 text-xs font-medium transition"
          :class="
            chartMode === 'bar'
              ? 'bg-[var(--surface)] text-[var(--ink-high)] ring-1 ring-[var(--border)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
          "
          @click="chartMode = 'bar'"
        >
          Bars
        </button>
      </div>
    </div>

    <div class="relative w-full overflow-hidden">
      <div
        v-if="activePoint"
        class="pointer-events-none absolute top-2 z-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-xs shadow-lg shadow-black/10"
        :style="{
          left: activePoint.x > width * 0.68 ? 'auto' : `calc(${(activePoint.x / width) * 100}% + 10px)`,
          right: activePoint.x > width * 0.68 ? `calc(${((width - activePoint.x) / width) * 100}% + 10px)` : 'auto',
        }"
      >
        <p class="font-medium text-[var(--ink-muted)]">{{ activePoint.label }}</p>
        <p class="font-mono-tabular mt-0.5 text-sm font-semibold text-[var(--ink-high)]">
          {{ formatCurrency(activePoint.revenue) }}
        </p>
        <p class="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
          {{ activePoint.orders }} {{ activePoint.orders === 1 ? "order" : "orders" }}
        </p>
      </div>

      <svg
        :viewBox="`0 0 ${width} ${height}`"
        class="h-[220px] w-full sm:h-[260px]"
        role="img"
        aria-label="Revenue trend chart"
        @mouseleave="hoveredIndex = null"
      >
        <defs>
          <linearGradient id="monopulseAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--chart-stroke)" stop-opacity="0.18" />
            <stop offset="100%" stop-color="var(--chart-stroke)" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <g v-for="(tick, idx) in ticks" :key="idx">
          <line
            :x1="padLeft"
            :x2="width - padRight"
            :y1="padTop + plotHeight - (tick / maxRevenue) * plotHeight"
            :y2="padTop + plotHeight - (tick / maxRevenue) * plotHeight"
            stroke="var(--chart-grid)"
            stroke-dasharray="3 4"
          />
          <text
            :x="padLeft - 8"
            :y="padTop + plotHeight - (tick / maxRevenue) * plotHeight + 3"
            text-anchor="end"
            fill="var(--ink-muted)"
            font-size="10"
            class="font-mono-tabular"
          >
            {{ formatCompactCurrency(tick) }}
          </text>
        </g>

        <template v-if="chartMode === 'area'">
          <path :d="areaPath" fill="url(#monopulseAreaFill)" class="transition-all duration-300" />
          <path
            :d="linePath"
            fill="none"
            stroke="var(--chart-stroke)"
            stroke-width="2"
            stroke-linecap="round"
            class="transition-all duration-300"
          />
        </template>

        <template v-else>
          <rect
            v-for="pt in coordinates"
            :key="`bar-${pt.date}`"
            :x="pt.x - barWidth / 2"
            :y="pt.y"
            :width="barWidth"
            :height="Math.max(2, padTop + plotHeight - pt.y)"
            rx="4"
            :fill="hoveredIndex === pt.index ? 'var(--chart-stroke)' : 'var(--chart-bar)'"
            :opacity="hoveredIndex === null || hoveredIndex === pt.index ? 0.92 : 0.4"
            class="transition-all duration-200"
          />
        </template>

        <line
          v-if="activePoint"
          :x1="activePoint.x"
          :x2="activePoint.x"
          :y1="padTop"
          :y2="padTop + plotHeight"
          stroke="var(--border-strong)"
          stroke-dasharray="3 3"
        />

        <circle
          v-for="pt in coordinates"
          :key="`dot-${pt.date}`"
          :cx="pt.x"
          :cy="pt.y"
          :r="hoveredIndex === pt.index ? 4.5 : chartMode === 'area' ? 2.5 : 0"
          fill="var(--surface)"
          stroke="var(--chart-stroke)"
          stroke-width="2"
          class="transition-all duration-150"
        />

        <text
          v-for="pt in coordinates"
          v-show="
            coordinates.length <= 8 ||
            pt.index === 0 ||
            pt.index === coordinates.length - 1 ||
            pt.index % Math.ceil(coordinates.length / 6) === 0
          "
          :key="`label-${pt.date}`"
          :x="pt.x"
          :y="height - 10"
          text-anchor="middle"
          fill="var(--ink-muted)"
          font-size="10"
          class="font-mono-tabular"
        >
          {{ pt.label }}
        </text>

        <rect
          v-for="pt in coordinates"
          :key="`hit-${pt.date}`"
          :x="pt.x - plotWidth / Math.max(coordinates.length, 1) / 2"
          :y="padTop"
          :width="plotWidth / Math.max(coordinates.length, 1)"
          :height="plotHeight + 10"
          fill="transparent"
          class="cursor-crosshair"
          @mouseenter="hoveredIndex = pt.index"
        />
      </svg>
    </div>
  </section>
</template>
