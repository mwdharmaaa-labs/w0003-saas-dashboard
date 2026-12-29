import type { Channel, PlanTier, Transaction, TransactionStatus } from "@/core/types";

const CUSTOMERS = [
  { name: "Nadia Pratama", company: "Karya Cloud", email: "nadia@karyacloud.io", region: "APAC" },
  { name: "Liam Brooks", company: "Northbeam Labs", email: "liam@northbeam.dev", region: "NA" },
  { name: "Sofia Lind", company: "Vektor Systems", email: "sofia@vektorsys.se", region: "EU" },
  { name: "Arjun Mehta", company: "Gridline Ops", email: "arjun@gridline.co", region: "APAC" },
  { name: "Maya Chen", company: "Fieldwork HQ", email: "maya@fieldwork.app", region: "NA" },
  { name: "Lucas Weber", company: "Krono Data", email: "lucas@kronodata.de", region: "EU" },
  { name: "Raka Wijaya", company: "Sinar Digital", email: "raka@sinardigital.id", region: "APAC" },
  { name: "Hannah Park", company: "Loomis AI", email: "hannah@loomis.ai", region: "NA" },
  { name: "Tomas Novak", company: "Brama Infra", email: "tomas@brama.cz", region: "EU" },
  { name: "Claire Moreau", company: "Atelier Byte", email: "claire@atelierbyte.fr", region: "EU" },
  { name: "Daniel Ortiz", company: "Pulso Metrics", email: "daniel@pulsometrics.io", region: "NA" },
  { name: "Alya Kusuma", company: "Awan Studio", email: "alya@awanstudio.id", region: "APAC" },
];

const PLANS: { tier: PlanTier; base: number; seats: number }[] = [
  { tier: "Starter", base: 49, seats: 2 },
  { tier: "Pro", base: 149, seats: 5 },
  { tier: "Team", base: 420, seats: 15 },
  { tier: "Enterprise", base: 1280, seats: 40 },
];

const CHANNELS: Channel[] = ["direct", "organic", "partner", "api"];
const METHODS = ["Visa •••• 4242", "Mastercard •••• 8819", "Wire Transfer", "Stripe Link"];

const STATUS_PATTERN: TransactionStatus[] = [
  "paid",
  "paid",
  "paid",
  "pending",
  "paid",
  "paid",
  "refunded",
  "paid",
  "pending",
  "paid",
];

function formatOffsetDate(daysAgo: number): string {
  const base = new Date("2026-12-28T00:00:00Z");
  base.setUTCDate(base.getUTCDate() - daysAgo);
  return base.toISOString().slice(0, 10);
}

export function createSeedTransactions(): Transaction[] {
  const list: Transaction[] = [];
  const total = 48;

  for (let i = 0; i < total; i += 1) {
    const daysAgo = i < 12 ? Math.floor((i * 7) / 12) : i < 28 ? 7 + Math.floor(((i - 12) * 23) / 16) : 30 + Math.floor(((i - 28) * 60) / 20);
    const customer = CUSTOMERS[i % CUSTOMERS.length];
    const planMeta = PLANS[(i * 3 + (i % 2)) % PLANS.length];
    const channel = CHANNELS[(i * 5 + 1) % CHANNELS.length];
    const status = STATUS_PATTERN[i % STATUS_PATTERN.length];
    const extraSeats = (i % 4) * 2;
    const seatCost = extraSeats * 18;
    const amount = planMeta.base + seatCost + ((i * 37) % 120);
    const invoiceNum = 2640 - i;

    list.push({
      id: `tx-${String(i + 1).padStart(3, "0")}`,
      invoice: `INV-${invoiceNum}`,
      customer: customer.name,
      email: customer.email,
      company: customer.company,
      plan: planMeta.tier,
      channel,
      status,
      amount,
      daysAgo,
      date: formatOffsetDate(daysAgo),
      region: customer.region,
      paymentMethod: METHODS[i % METHODS.length],
      items: [
        {
          label: `${planMeta.tier} Plan (${planMeta.seats} seats)`,
          quantity: 1,
          unitPrice: planMeta.base,
        },
        ...(extraSeats > 0
          ? [{ label: "Additional active seats", quantity: extraSeats, unitPrice: 18 }]
          : []),
        {
          label: "Usage metering & analytics add-on",
          quantity: 1,
          unitPrice: (i * 37) % 120,
        },
      ].filter((item) => item.unitPrice > 0),
    });
  }

  return list;
}
