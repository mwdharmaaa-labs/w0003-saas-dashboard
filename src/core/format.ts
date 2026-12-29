export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  return `$${Math.round(value)}`;
}

export function formatPercent(value: number, signed = false): string {
  const fixed = value.toFixed(1);
  if (signed && value > 0) return `+${fixed}%`;
  return `${fixed}%`;
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatChannelLabel(channel: string): string {
  const labels: Record<string, string> = {
    direct: "Direct Web",
    organic: "Organic Search",
    partner: "Partner Referral",
    api: "API Checkout",
  };
  return labels[channel] ?? channel;
}
