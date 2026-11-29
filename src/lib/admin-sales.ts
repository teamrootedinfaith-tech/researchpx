export const salesRanges = ["today", "7d", "30d", "all"] as const;
export type SalesRange = (typeof salesRanges)[number];

export type SalesOrder = {
  status: string;
  totalCents: number;
  createdAt: Date;
};

export function parseSalesRange(value: string | undefined): SalesRange {
  if (value === "today" || value === "7d" || value === "30d" || value === "all") return value;
  return "7d";
}

export function phoenixDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Phoenix",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function shiftDay(day: string, delta: number) {
  const [year, month, date] = day.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, date));
  utc.setUTCDate(utc.getUTCDate() + delta);
  return utc.toISOString().slice(0, 10);
}

export function summarizePaidSales(orders: SalesOrder[], range: SalesRange, now = new Date()) {
  const today = phoenixDay(now);
  const start = range === "all" ? null : range === "today" ? today : range === "7d" ? shiftDay(today, -6) : shiftDay(today, -29);
  const paid = orders.filter((order) => {
    if (order.status !== "paid") return false;
    if (!start) return true;
    const day = phoenixDay(order.createdAt);
    return day >= start && day <= today;
  });
  const buckets = new Map<string, { count: number; cents: number }>();
  for (const order of paid) {
    const day = phoenixDay(order.createdAt);
    const row = buckets.get(day) ?? { count: 0, cents: 0 };
    row.count += 1;
    row.cents += order.totalCents;
    buckets.set(day, row);
  }
  return {
    range,
    orderCount: paid.length,
    revenueCents: paid.reduce((sum, order) => sum + order.totalCents, 0),
    days: [...buckets.entries()]
      .map(([day, row]) => ({ day, count: row.count, cents: row.cents }))
      .sort((a, b) => b.day.localeCompare(a.day)),
  };
}
