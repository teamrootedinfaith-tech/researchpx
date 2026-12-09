export const closedOrderStatuses = new Set(["refunded", "cancelled", "canceled"]);

export type AffiliateOrder = {
  id: string;
  number: string;
  status: string;
  createdAt: Date;
  code: string;
  merchandiseCents: number;
  promoCents: number;
  subscribeCents: number;
  membershipCents: number;
  paymentDiscountCents: number;
  lines: { sku: string; name: string; size: string; quantity: number; unitCents: number }[];
};

export type MoneyParts = { subtotalCents: number; discountCents: number; netCents: number; units: number };

export function normalizeAffiliateCode(raw: string) {
  return raw.trim().toUpperCase();
}

export function rateIsSet(rateBps: number | null | undefined) {
  return rateBps != null && rateBps > 0;
}

export function commissionCents(netCents: number, rateBps: number | null | undefined) {
  if (!rateIsSet(rateBps)) return null;
  return Math.round(netCents * (rateBps as number) / 10000);
}

export function orderMoney(order: Pick<AffiliateOrder, "merchandiseCents" | "promoCents" | "subscribeCents" | "membershipCents" | "paymentDiscountCents" | "lines">): MoneyParts {
  const discountCents = order.promoCents + order.subscribeCents + order.membershipCents + order.paymentDiscountCents;
  return {
    subtotalCents: order.merchandiseCents,
    discountCents,
    netCents: order.merchandiseCents - discountCents,
    units: order.lines.reduce((sum, line) => sum + line.quantity, 0),
  };
}

export function isPaidSale(status: string) {
  return status === "paid";
}

export function isClosedOut(status: string) {
  return closedOrderStatuses.has(status);
}

export function maskOrderNumber(number: string) {
  const tail = number.replace(/\s/g, "").slice(-4);
  return `····${tail}`;
}

export function itemSummary(lines: AffiliateOrder["lines"]) {
  return lines.map((line) => `${line.name} ${line.size} × ${line.quantity}`).join(", ");
}

export type RangeInput = { preset: "7" | "30" | "90" | "all" | "custom"; from?: string; to?: string; now?: Date };

export function rangeBounds(input: RangeInput) {
  const now = input.now ?? new Date();
  if (input.preset === "all") return { from: null as Date | null, to: null as Date | null };
  if (input.preset === "custom") {
    const from = parseDay(input.from);
    const to = parseDay(input.to, true);
    return { from, to };
  }
  const days = input.preset === "7" ? 7 : input.preset === "90" ? 90 : 30;
  return { from: new Date(now.getTime() - days * 24 * 60 * 60 * 1000), to: null as Date | null };
}

function parseDay(value: string | undefined, end = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day, end ? 23 : 0, end ? 59 : 0, end ? 59 : 0, end ? 999 : 0));
}

export function inRange(date: Date, bounds: { from: Date | null; to: Date | null }) {
  if (bounds.from && date < bounds.from) return false;
  if (bounds.to && date > bounds.to) return false;
  return true;
}

export function portalRow(order: AffiliateOrder, rateBps: number | null | undefined) {
  const money = orderMoney(order);
  const paid = isPaidSale(order.status);
  return {
    date: order.createdAt.toISOString(),
    orderNumber: maskOrderNumber(order.number),
    items: itemSummary(order.lines),
    subtotalCents: money.subtotalCents,
    discountCents: money.discountCents,
    netCents: money.netCents,
    status: order.status,
    commissionCents: paid ? commissionCents(money.netCents, rateBps) : null,
  };
}

const hiddenKeys = ["email", "phone", "shipName", "name", "address1", "address2", "city", "region", "postalCode", "country"];

export function portalRowIsPrivate(row: Record<string, unknown>) {
  return hiddenKeys.every((key) => !(key in row));
}

export function summarize(orders: AffiliateOrder[], rateBps: number | null | undefined) {
  const paid = orders.filter((order) => isPaidSale(order.status));
  const closed = orders.filter((order) => isClosedOut(order.status));
  let revenueCents = 0;
  let units = 0;
  let commission: number | null = rateIsSet(rateBps) ? 0 : null;
  for (const order of paid) {
    const money = orderMoney(order);
    revenueCents += money.netCents;
    units += money.units;
    const cut = commissionCents(money.netCents, rateBps);
    if (commission != null && cut != null) commission += cut;
  }
  return {
    paidOrders: paid.length,
    revenueCents,
    units,
    commissionCents: commission,
    excludedOrders: closed.length,
  };
}

export function dailySales(orders: AffiliateOrder[], bounds: { from: Date | null; to: Date | null }, now = new Date()) {
  const paid = orders.filter((order) => isPaidSale(order.status));
  const end = bounds.to ?? now;
  const start = bounds.from ?? new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
  const days: { day: string; cents: number }[] = [];
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const last = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  const guard = 120;
  let steps = 0;
  while (cursor <= last && steps < guard) {
    const day = cursor.toISOString().slice(0, 10);
    const cents = paid
      .filter((order) => order.createdAt.toISOString().slice(0, 10) === day)
      .reduce((sum, order) => sum + orderMoney(order).netCents, 0);
    days.push({ day, cents });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    steps += 1;
  }
  return days;
}

export function codeBreakdown(orders: AffiliateOrder[]) {
  const rows = new Map<string, { code: string; orders: number; revenueCents: number; units: number }>();
  for (const order of orders.filter((item) => isPaidSale(item.status))) {
    const code = order.code || "—";
    const money = orderMoney(order);
    const current = rows.get(code) ?? { code, orders: 0, revenueCents: 0, units: 0 };
    current.orders += 1;
    current.revenueCents += money.netCents;
    current.units += money.units;
    rows.set(code, current);
  }
  return [...rows.values()].sort((a, b) => b.revenueCents - a.revenueCents || b.orders - a.orders);
}

export function productBreakdown(orders: AffiliateOrder[]) {
  const rows = new Map<string, { sku: string; name: string; size: string; units: number; salesCents: number }>();
  for (const order of orders.filter((item) => isPaidSale(item.status))) {
    const money = orderMoney(order);
    const gross = order.lines.reduce((sum, line) => sum + line.unitCents * line.quantity, 0);
    for (const line of order.lines) {
      const key = `${line.sku}|${line.size}`;
      const lineGross = line.unitCents * line.quantity;
      const share = gross > 0 ? lineGross / gross : 0;
      const current = rows.get(key) ?? { sku: line.sku, name: line.name, size: line.size, units: 0, salesCents: 0 };
      current.units += line.quantity;
      current.salesCents += Math.round(money.netCents * share);
      rows.set(key, current);
    }
  }
  return [...rows.values()].sort((a, b) => b.salesCents - a.salesCents || a.name.localeCompare(b.name));
}

/** Session user only. A requested id that is not theirs is refused. */
export function scopedUserId(sessionUserId: string | null | undefined, requestedUserId: string | null | undefined) {
  if (!sessionUserId) return { ok: false as const, status: 401 as const };
  if (requestedUserId && requestedUserId !== sessionUserId) return { ok: false as const, status: 404 as const };
  return { ok: true as const, userId: sessionUserId };
}

export function owedCents(commissionCents: number | null, paidOutCents: number) {
  if (commissionCents == null) return null;
  return commissionCents - paidOutCents;
}
