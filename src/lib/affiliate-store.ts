import { prisma } from "@/lib/db";
import { site } from "@/config";
import {
  codeBreakdown,
  commissionCents,
  dailySales,
  inRange,
  itemSummary,
  maskOrderNumber,
  orderMoney,
  owedCents,
  productBreakdown,
  rangeBounds,
  summarize,
  type AffiliateOrder,
  type RangeInput,
} from "@/lib/affiliate";
import { codeAvailability } from "@/lib/partner-store";

const orderSelect = {
  id: true,
  number: true,
  status: true,
  createdAt: true,
  partnerCode: true,
  promoCode: true,
  merchandiseCents: true,
  promoCents: true,
  subscribeCents: true,
  membershipCents: true,
  paymentDiscountCents: true,
  email: true,
  phone: true,
  shipName: true,
  address1: true,
  city: true,
  region: true,
  postalCode: true,
  lines: { select: { sku: true, name: true, size: true, quantity: true, unitCents: true } },
} as const;

function asAffiliate(order: {
  id: string;
  number: string;
  status: string;
  createdAt: Date;
  partnerCode: string;
  promoCode: string;
  merchandiseCents: number;
  promoCents: number;
  subscribeCents: number;
  membershipCents: number;
  paymentDiscountCents: number;
  lines: AffiliateOrder["lines"];
}): AffiliateOrder {
  return {
    id: order.id,
    number: order.number,
    status: order.status,
    createdAt: order.createdAt,
    code: order.partnerCode || order.promoCode,
    merchandiseCents: order.merchandiseCents,
    promoCents: order.promoCents,
    subscribeCents: order.subscribeCents,
    membershipCents: order.membershipCents,
    paymentDiscountCents: order.paymentDiscountCents,
    lines: order.lines,
  };
}

export async function affiliateForUser(userId: string) {
  return prisma.partner.findUnique({
    where: { userId },
    include: { codes: { orderBy: { createdAt: "asc" } }, user: { select: { email: true } } },
  });
}

export async function loadAffiliateOrders(partnerId: string) {
  const rows = await prisma.order.findMany({
    where: { partnerId },
    orderBy: { createdAt: "desc" },
    select: orderSelect,
  });
  return rows.map(asAffiliate);
}

export async function affiliatePortal(userId: string, range: RangeInput) {
  const partner = await affiliateForUser(userId);
  if (!partner) return null;
  const bounds = rangeBounds(range);
  const orders = (await loadAffiliateOrders(partner.id)).filter((order) => inRange(order.createdAt, bounds));
  const codes = [partner.code, ...partner.codes.filter((row) => row.active).map((row) => row.code)];
  return {
    name: partner.displayName,
    status: partner.status,
    rateBps: partner.salesRateBps,
    codes: codes.map((code) => ({ code, link: `${site.url}/?ref=${code}` })),
    summary: summarize(orders, partner.salesRateBps),
    days: dailySales(orders, bounds, range.now),
    orders: orders.slice(0, 25).map((order) => {
      const money = orderMoney(order);
      return {
        date: order.createdAt.toISOString(),
        orderNumber: maskOrderNumber(order.number),
        items: itemSummary(order.lines),
        subtotalCents: money.subtotalCents,
        discountCents: money.discountCents,
        netCents: money.netCents,
        status: order.status,
        commissionCents: order.status === "paid" ? commissionCents(money.netCents, partner.salesRateBps) : null,
      };
    }),
  };
}

export async function affiliateLeaderboard(range: RangeInput) {
  const partners = await prisma.partner.findMany({
    include: { codes: true, affiliatePayouts: true },
    orderBy: { displayName: "asc" },
  });
  const bounds = rangeBounds(range);
  const rows = [];
  for (const partner of partners) {
    const orders = (await loadAffiliateOrders(partner.id)).filter((order) => inRange(order.createdAt, bounds));
    const summary = summarize(orders, partner.salesRateBps);
    const paidOut = partner.affiliatePayouts.reduce((sum, row) => sum + row.amountCents, 0);
    rows.push({
      id: partner.id,
      name: partner.displayName,
      status: partner.status,
      code: partner.code,
      extraCodes: partner.codes.length,
      rateBps: partner.salesRateBps,
      ...summary,
      paidOutCents: paidOut,
      owedCents: owedCents(summary.commissionCents, paidOut),
    });
  }
  return rows.sort((a, b) => b.revenueCents - a.revenueCents || b.paidOrders - a.paidOrders || a.name.localeCompare(b.name));
}

export async function affiliateDetail(id: string, range: RangeInput) {
  const partner = await prisma.partner.findUnique({
    where: { id },
    include: { user: { select: { email: true, name: true } }, codes: { orderBy: { createdAt: "asc" } }, affiliatePayouts: { orderBy: { createdAt: "desc" } } },
  });
  if (!partner) return null;
  const bounds = rangeBounds(range);
  const stored = await prisma.order.findMany({
    where: { partnerId: id },
    orderBy: { createdAt: "desc" },
    select: orderSelect,
  });
  const all = stored.map(asAffiliate);
  const orders = all.filter((order) => inRange(order.createdAt, bounds));
  const summary = summarize(orders, partner.salesRateBps);
  const paidOut = partner.affiliatePayouts.reduce((sum, row) => sum + row.amountCents, 0);
  return {
    partner,
    summary,
    paidOutCents: paidOut,
    owedCents: owedCents(summary.commissionCents, paidOut),
    days: dailySales(orders, bounds, range.now),
    codes: codeBreakdown(orders),
    products: productBreakdown(orders),
    orders: stored.filter((order) => inRange(order.createdAt, bounds)).slice(0, 100),
  };
}

export async function attachAffiliate(input: { email: string; displayName: string; code: string }) {
  const email = input.email.trim().toLowerCase();
  if (!email.includes("@")) return { ok: false as const, error: "Enter the account email." };
  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (!user) return { ok: false as const, error: "No account uses that email yet. They can sign up, then you can attach them." };
  const availability = await codeAvailability(input.code);
  if (!availability.available) return { ok: false as const, error: availability.error };
  const name = input.displayName.trim();
  const existing = await prisma.partner.findUnique({ where: { userId: user.id } });
  if (existing) {
    await prisma.partnerCode.create({ data: { partnerId: existing.id, code: availability.code } });
    return { ok: true as const, id: existing.id };
  }
  if (name.length < 2) return { ok: false as const, error: "Enter a display name." };
  const created = await prisma.partner.create({
    data: {
      userId: user.id,
      displayName: name,
      code: availability.code,
      status: "active",
      termsAcceptedAt: new Date(),
    },
  });
  return { ok: true as const, id: created.id };
}

export async function saveAffiliate(id: string, input: { displayName: string; status: string; percent: string }) {
  const name = input.displayName.trim();
  if (name.length < 2) return { ok: false as const, error: "Enter a display name." };
  const status = input.status === "suspended" ? "suspended" : "active";
  const raw = input.percent.trim();
  let salesRateBps: number | null = null;
  if (raw) {
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 100) return { ok: false as const, error: "Enter a percent from 0 to 100, or leave it blank." };
    salesRateBps = Math.round(value * 100);
  }
  await prisma.partner.update({ where: { id }, data: { displayName: name, status, salesRateBps } });
  return { ok: true as const };
}

export async function addAffiliateCode(id: string, raw: string) {
  const availability = await codeAvailability(raw);
  if (!availability.available) return { ok: false as const, error: availability.error };
  await prisma.partnerCode.create({ data: { partnerId: id, code: availability.code } });
  return { ok: true as const };
}

export async function setCodeActive(id: string, active: boolean) {
  await prisma.partnerCode.update({ where: { id }, data: { active } });
}

export async function recordAffiliatePayout(id: string, dollars: string, note: string) {
  const amount = Number(dollars);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false as const, error: "Enter the amount you paid." };
  const amountCents = Math.round(amount * 100);
  await prisma.affiliatePayout.create({ data: { partnerId: id, amountCents, note: note.trim().slice(0, 200) } });
  return { ok: true as const };
}

export function csvEscape(value: string | number) {
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export async function ordersCsv(range: RangeInput) {
  const partners = await prisma.partner.findMany();
  const names = new Map(partners.map((partner) => [partner.id, partner.displayName]));
  const rates = new Map(partners.map((partner) => [partner.id, partner.salesRateBps]));
  const bounds = rangeBounds(range);
  const orders = await prisma.order.findMany({
    where: { partnerId: { not: "" } },
    orderBy: { createdAt: "desc" },
    select: { ...orderSelect, partnerId: true },
  });
  const lines = ["date,order,status,code,affiliate,email,subtotal,discount,net,units,commission"];
  for (const order of orders) {
    if (!inRange(order.createdAt, bounds)) continue;
    const view = asAffiliate(order);
    const money = orderMoney(view);
    const cut = order.status === "paid" ? commissionCents(money.netCents, rates.get(order.partnerId)) : null;
    lines.push(
      [
        order.createdAt.toISOString(),
        order.number,
        order.status,
        view.code,
        names.get(order.partnerId) ?? "",
        order.email,
        (money.subtotalCents / 100).toFixed(2),
        (money.discountCents / 100).toFixed(2),
        (money.netCents / 100).toFixed(2),
        money.units,
        cut == null ? "" : (cut / 100).toFixed(2),
      ].map(csvEscape).join(","),
    );
  }
  return lines.join("\n");
}

export async function summaryCsv(range: RangeInput) {
  const rows = await affiliateLeaderboard(range);
  const lines = ["affiliate,code,status,paidOrders,netRevenue,units,rate,commission,paidOut,owed"];
  for (const row of rows) {
    lines.push(
      [
        row.name,
        row.code,
        row.status,
        row.paidOrders,
        (row.revenueCents / 100).toFixed(2),
        row.units,
        row.rateBps == null || row.rateBps <= 0 ? "" : (row.rateBps / 100).toFixed(2),
        row.commissionCents == null ? "" : (row.commissionCents / 100).toFixed(2),
        (row.paidOutCents / 100).toFixed(2),
        row.owedCents == null ? "" : (row.owedCents / 100).toFixed(2),
      ].map(csvEscape).join(","),
    );
  }
  return lines.join("\n");
}

export function parseRange(params: { range?: string; from?: string; to?: string }): RangeInput {
  const preset = params.range === "7" || params.range === "90" || params.range === "all" || params.range === "custom" ? params.range : "30";
  return { preset, from: params.from, to: params.to };
}
