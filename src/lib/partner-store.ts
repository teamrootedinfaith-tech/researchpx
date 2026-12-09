import { promoCodes } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import {
  approvalStatus,
  captionsFor,
  cleanHandle,
  codeProblem,
  commissionForOrder,
  isSelfReferral,
  normalizeCode,
  paidProductCents,
  partnerDiscount,
  type PartnerView,
} from "@/lib/partners";
import { site } from "@/config";

const ranges = { "7": 7, "30": 30, "90": 90, all: 0 } as const;
export type RangeKey = keyof typeof ranges;

export function isRange(value: string): value is RangeKey {
  return value === "7" || value === "30" || value === "90" || value === "all";
}

function since(range: RangeKey) {
  if (range === "all") return null;
  return new Date(Date.now() - ranges[range] * 24 * 60 * 60 * 1000);
}

export async function findActiveCode(raw: string) {
  const code = normalizeCode(raw);
  if (!code) return null;
  const direct = await prisma.partner.findFirst({
    where: { code: { equals: code, mode: "insensitive" }, status: "active" },
    include: { user: { select: { email: true } } },
  });
  if (direct) return { partner: direct, code: normalizeCode(direct.code) };
  const extra = await prisma.partnerCode.findFirst({
    where: { code: { equals: code, mode: "insensitive" }, active: true, partner: { status: "active" } },
    include: { partner: { include: { user: { select: { email: true } } } } },
  });
  if (!extra) return null;
  return { partner: extra.partner, code: normalizeCode(extra.code) };
}

export async function promoExtras(rawCode: string) {
  const code = normalizeCode(rawCode);
  if (!code || code in promoCodes) return {};
  const match = await findActiveCode(code);
  if (!match) return {};
  return { [match.code]: partnerDiscount };
}

export async function resolvePartnerForOrder(input: { enteredCode: string; cookieCode: string; buyerUserId: string | null; buyerEmail: string }) {
  const entered = await findActiveCode(input.enteredCode);
  const cookie = entered ? null : await findActiveCode(input.cookieCode);
  const match = entered ?? cookie;
  if (!match) return { partnerId: "", partnerCode: "" };
  const partner = match.partner;
  const code = match.code;
  const self = isSelfReferral({
    partnerUserId: partner.userId,
    partnerEmail: partner.user.email ?? "",
    buyerUserId: input.buyerUserId,
    buyerEmail: input.buyerEmail,
    buyerOwnsCode: input.buyerUserId === partner.userId,
  });
  if (self) return { partnerId: "", partnerCode: "" };
  return { partnerId: partner.id, partnerCode: code };
}

export async function recordClick(rawCode: string) {
  const match = await findActiveCode(rawCode);
  if (!match) return "";
  await prisma.partnerClick.create({ data: { partnerId: match.partner.id } });
  return match.code;
}

export async function codeAvailability(raw: string) {
  const problem = codeProblem(raw);
  if (problem) return { available: false as const, code: "", error: problem };
  const code = normalizeCode(raw);
  const existing = await prisma.partner.findFirst({ where: { code: { equals: code, mode: "insensitive" } } });
  const extra = existing ? null : await prisma.partnerCode.findFirst({ where: { code: { equals: code, mode: "insensitive" } } });
  if (existing || extra) return { available: false as const, code: "", error: "That code is already in use." };
  return { available: true as const, code, error: "" };
}

export async function createPartner(input: { userId: string; displayName: string; code: string; tiktok: string; instagram: string; referredByCode: string }) {
  const name = input.displayName.trim();
  if (name.length < 2) return { ok: false as const, error: "Enter the name you want on the account." };
  const availability = await codeAvailability(input.code);
  if (!availability.available || !availability.code) return { ok: false as const, error: availability.error };
  const existing = await prisma.partner.findUnique({ where: { userId: input.userId } });
  if (existing) return { ok: false as const, error: "This account already has a partner profile." };
  const partner = await prisma.partner.create({
    data: {
      userId: input.userId,
      displayName: name,
      code: availability.code,
      tiktok: cleanHandle(input.tiktok),
      instagram: cleanHandle(input.instagram),
      referredByCode: normalizeCode(input.referredByCode).slice(0, 16),
      status: "active",
    },
  });
  return { ok: true as const, partner };
}

async function lineCost(lines: { sku: string; quantity: number }[]) {
  const skus = [...new Set(lines.map((line) => line.sku))];
  const rows = await prisma.productCost.findMany({ where: { sku: { in: skus } } });
  const costs = new Map(rows.map((row) => [row.sku, row.costCents]));
  let total = 0;
  for (const line of lines) {
    const cost = costs.get(line.sku);
    if (cost == null) return null;
    total += cost * line.quantity;
  }
  return total;
}

export async function syncPartner(partnerId: string) {
  const partner = await prisma.partner.findUnique({ where: { id: partnerId }, include: { user: { select: { email: true } } } });
  if (!partner) return;
  const setting = await prisma.shopSetting.findUnique({ where: { id: "default" } });
  const orders = await prisma.order.findMany({
    where: { partnerId, status: { in: ["paid", "refunded", "cancelled"] } },
    include: { lines: true },
    orderBy: { createdAt: "asc" },
  });
  let referred = 0;
  const customers = new Set<string>();
  for (const order of orders) {
    const self = isSelfReferral({
      partnerUserId: partner.userId,
      partnerEmail: partner.user.email ?? "",
      buyerUserId: order.userId,
      buyerEmail: order.email,
      buyerOwnsCode: order.userId === partner.userId,
    });
    const refunded = order.status === "refunded" || order.status === "cancelled";
    if (self || refunded) {
      await prisma.commission.upsert({
        where: { orderId: order.id },
        create: {
          partnerId,
          orderId: order.id,
          orderNumber: order.number,
          status: "reversed",
          kind: "percent",
          amountCents: 0,
          creditCents: 0,
          note: self ? "self_referral" : "refund",
          reversedAt: new Date(),
        },
        update: { status: "reversed", note: self ? "self_referral" : "refund", reversedAt: new Date() },
      });
      continue;
    }
    referred += 1;
    customers.add(order.email.trim().toLowerCase());
    const productCostCents = await lineCost(order.lines);
    const draft = commissionForOrder({
      orderIndex: referred,
      qualifiedCustomers: customers.size,
      discountedSubtotalCents: paidProductCents(order),
      productCostCents,
      shippingCostCents: setting?.shippingCostCents ?? null,
      overrideBps: partner.rateOverrideBps,
      asCredit: partner.payoutMethod === "credit",
    });
    const existing = await prisma.commission.findUnique({ where: { orderId: order.id } });
    if (existing?.status === "paid" || existing?.status === "approved") continue;
    let status: string = draft.status;
    if (status === "accruing") status = approvalStatus({ status, shippedAt: order.shippedAt, now: new Date() });
    const data = {
      partnerId,
      orderNumber: order.number,
      status,
      kind: draft.kind,
      rateBps: Math.round(draft.rate * 10000),
      amountCents: draft.amountCents,
      creditCents: draft.creditCents,
      note: draft.note,
      approveAt: order.shippedAt ? new Date(order.shippedAt.getTime() + 14 * 24 * 60 * 60 * 1000) : null,
      approvedAt: status === "approved" ? existing?.approvedAt ?? new Date() : null,
    };
    await prisma.commission.upsert({
      where: { orderId: order.id },
      create: { ...data, orderId: order.id },
      update: data,
    });
  }
  const count = customers.size;
  await prisma.partner.update({
    where: { id: partnerId },
    data: {
      vialReward: partner.vialReward === "none" && count >= 5 ? "earned" : partner.vialReward,
      creditReward: partner.creditReward === "none" && count >= 9 ? "earned" : partner.creditReward,
    },
  });
}

function payableOf(row: { status: string; amountCents: number; creditCents: number }, credit: boolean) {
  return credit ? row.creditCents : row.amountCents;
}

export async function partnerView(userId: string, range: RangeKey): Promise<PartnerView | null> {
  const partner = await prisma.partner.findUnique({ where: { userId } });
  if (!partner) return null;
  if (partner.status !== "suspended") await syncPartner(partner.id);
  const fresh = await prisma.partner.findUnique({ where: { id: partner.id } });
  if (!fresh) return null;
  const rows = await prisma.commission.findMany({ where: { partnerId: fresh.id }, orderBy: { createdAt: "desc" } });
  const credit = fresh.payoutMethod === "credit";
  const payableCents = rows.filter((row) => row.status === "approved").reduce((sum, row) => sum + payableOf(row, credit), 0);
  const accruingCents = rows.filter((row) => row.status === "accruing" || row.status === "pending_review").reduce((sum, row) => sum + payableOf(row, credit), 0);
  const paidCents = rows.filter((row) => row.status === "paid").reduce((sum, row) => sum + payableOf(row, credit), 0);
  const start = since(range);
  const [clicks, conversions, customers] = await Promise.all([
    prisma.partnerClick.count({ where: { partnerId: fresh.id, ...(start ? { createdAt: { gte: start } } : {}) } }),
    prisma.order.count({ where: { partnerId: fresh.id, status: "paid", ...(start ? { createdAt: { gte: start } } : {}) } }),
    prisma.order.findMany({ where: { partnerId: fresh.id, status: "paid" }, select: { email: true }, distinct: ["email"] }),
  ]);
  return {
    preview: false,
    name: fresh.displayName,
    code: fresh.code,
    active: fresh.status === "active",
    suspended: fresh.status === "suspended",
    payableCents,
    accruingCents,
    paidCents,
    customers: customers.length,
    clicks,
    conversions,
    range,
    ledger: rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      status: row.status,
      kind: row.kind,
      amountCents: row.amountCents,
      creditCents: row.creditCents,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    })),
    payoutMethod: fresh.payoutMethod,
    payoutDetail: fresh.payoutDetail,
    termsAccepted: Boolean(fresh.termsAcceptedAt),
    captions: captionsFor(fresh.code),
    link: `${site.url}/?ref=${fresh.code}`,
    vialReward: fresh.vialReward,
    creditReward: fresh.creditReward,
  };
}

export async function setPartnerActive(userId: string, active: boolean) {
  const partner = await prisma.partner.findUnique({ where: { userId } });
  if (!partner || partner.status === "suspended") return { ok: false as const, error: "This code cannot be changed." };
  await prisma.partner.update({ where: { id: partner.id }, data: { status: active ? "active" : "paused" } });
  return { ok: true as const };
}

export async function savePayoutProfile(userId: string, input: { method: string; detail: string; terms: boolean }) {
  const partner = await prisma.partner.findUnique({ where: { userId } });
  if (!partner) return { ok: false as const, error: "Apply before choosing a payout." };
  const method = input.method;
  if (!["paypal", "venmo", "zelle", "ach", "credit"].includes(method)) return { ok: false as const, error: "Choose a payout method." };
  if (!input.terms && !partner.termsAcceptedAt) return { ok: false as const, error: "Accept the partner terms before a payout method is saved." };
  if (method !== "credit" && input.detail.trim().length < 3) return { ok: false as const, error: "Enter the account details for that payout method." };
  await prisma.partner.update({
    where: { id: partner.id },
    data: {
      payoutMethod: method,
      payoutDetail: method === "credit" ? "" : input.detail.trim().slice(0, 160),
      termsAcceptedAt: partner.termsAcceptedAt ?? new Date(),
    },
  });
  return { ok: true as const };
}

export async function requestPayout(userId: string) {
  const partner = await prisma.partner.findUnique({ where: { userId } });
  if (!partner?.termsAcceptedAt || !partner.payoutMethod) return { ok: false as const, error: "Accept the terms and choose a payout method first." };
  await syncPartner(partner.id);
  const pending = await prisma.partnerPayout.findFirst({ where: { partnerId: partner.id, status: "pending" } });
  if (pending) return { ok: false as const, error: "A payout is already waiting for admin." };
  const rows = await prisma.commission.findMany({ where: { partnerId: partner.id, status: "approved" } });
  const credit = partner.payoutMethod === "credit";
  const amount = rows.reduce((sum, row) => sum + (credit ? row.creditCents : row.amountCents), 0);
  if (amount <= 0) return { ok: false as const, error: "Nothing is approved to pay out yet." };
  if (!credit && amount < 5000) return { ok: false as const, error: "Cash payouts start at $50." };
  const payout = await prisma.partnerPayout.create({
    data: { partnerId: partner.id, amountCents: amount, method: partner.payoutMethod, status: "pending" },
  });
  return { ok: true as const, payoutId: payout.id };
}

export function previewView(range: RangeKey = "30"): PartnerView {
  return {
    preview: true,
    name: "Preview Partner",
    code: "YOURCODE",
    active: true,
    suspended: false,
    payableCents: 4200,
    accruingCents: 1800,
    paidCents: 0,
    customers: 4,
    clicks: 26,
    conversions: 4,
    range,
    ledger: [
      { id: "s1", orderNumber: "SAMPLE-1001", status: "approved", kind: "profit", amountCents: 2200, creditCents: 4400, note: "", createdAt: "2026-11-02T00:00:00.000Z" },
      { id: "s2", orderNumber: "SAMPLE-1002", status: "accruing", kind: "profit", amountCents: 1800, creditCents: 3600, note: "", createdAt: "2026-11-18T00:00:00.000Z" },
      { id: "s3", orderNumber: "SAMPLE-1003", status: "pending_review", kind: "profit", amountCents: 0, creditCents: 0, note: "missing_cost", createdAt: "2026-11-20T00:00:00.000Z" },
      { id: "s4", orderNumber: "SAMPLE-1004", status: "approved", kind: "percent", amountCents: 2000, creditCents: 4000, note: "", createdAt: "2026-11-25T00:00:00.000Z" },
    ],
    payoutMethod: "",
    payoutDetail: "",
    termsAccepted: false,
    captions: captionsFor("YOURCODE"),
    link: `${site.url}/?ref=YOURCODE`,
    vialReward: "none",
    creditReward: "none",
  };
}

export async function listPartners() {
  const partners = await prisma.partner.findMany({ include: { user: { select: { email: true } } }, orderBy: { createdAt: "desc" } });
  for (const partner of partners) {
    if (partner.status !== "suspended") await syncPartner(partner.id);
  }
  return prisma.partner.findMany({
    include: { user: { select: { email: true } }, commissions: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function setPartnerStatus(id: string, status: "active" | "suspended") {
  await prisma.partner.update({ where: { id }, data: { status } });
}

export async function setRateOverride(id: string, percent: string) {
  const trimmed = percent.trim();
  const rateOverrideBps = trimmed === "" ? null : Math.round(Number(trimmed) * 100);
  if (rateOverrideBps != null && (!Number.isFinite(rateOverrideBps) || rateOverrideBps < 0 || rateOverrideBps > 10000)) {
    return { ok: false as const };
  }
  await prisma.partner.update({ where: { id }, data: { rateOverrideBps } });
  await syncPartner(id);
  return { ok: true as const };
}

export async function setCommissionStatus(id: string, status: "approved" | "reversed") {
  await prisma.commission.update({
    where: { id },
    data: {
      status,
      approvedAt: status === "approved" ? new Date() : null,
      reversedAt: status === "reversed" ? new Date() : null,
      note: status === "reversed" ? "admin" : "",
    },
  });
}

export async function markPayoutPaid(id: string) {
  const payout = await prisma.partnerPayout.update({ where: { id }, data: { status: "paid", paidAt: new Date() } });
  await prisma.commission.updateMany({
    where: { partnerId: payout.partnerId, status: "approved" },
    data: { status: "paid", paidAt: new Date() },
  });
}

export async function saveProductCost(sku: string, dollars: string) {
  const trimmed = dollars.trim();
  if (!trimmed) {
    await prisma.productCost.upsert({ where: { sku }, create: { sku, costCents: null }, update: { costCents: null } });
    return;
  }
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount < 0) return;
  await prisma.productCost.upsert({ where: { sku }, create: { sku, costCents: Math.round(amount * 100) }, update: { costCents: Math.round(amount * 100) } });
}

export async function saveShippingCost(dollars: string) {
  const trimmed = dollars.trim();
  const shippingCostCents = trimmed === "" ? null : Math.round(Number(trimmed) * 100);
  if (shippingCostCents != null && (!Number.isFinite(shippingCostCents) || shippingCostCents < 0)) return;
  await prisma.shopSetting.upsert({
    where: { id: "default" },
    create: { id: "default", shippingCostCents },
    update: { shippingCostCents },
  });
}

export async function costTable() {
  const { catalog } = await import("@/data/catalog");
  const rows = await prisma.productCost.findMany();
  const known = new Map(rows.map((row) => [row.sku, row.costCents]));
  const setting = await prisma.shopSetting.findUnique({ where: { id: "default" } });
  const variants = catalog.flatMap((product) => product.options.map((option) => ({ sku: option.sku, name: product.name, size: option.size, pack: option.pack, costCents: known.has(option.sku) ? known.get(option.sku) ?? null : null })));
  return { variants, shippingCostCents: setting?.shippingCostCents ?? null, missing: variants.some((row) => row.costCents == null) || setting?.shippingCostCents == null };
}
