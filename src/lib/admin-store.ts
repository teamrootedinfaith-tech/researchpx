import { notFound } from "next/navigation";
import { catalog } from "@/data/catalog";
import { requireAdmin } from "@/lib/admin";
import { buildCustomerRows, normalizeEmail } from "@/lib/admin-customers";
import { inventoryRows, sellableSkuSet, type InventorySource } from "@/lib/admin-inventory";
import { parseCompareAt } from "@/lib/compare-at";
import { effectivePrice, overrideToStore, parseSellingPrice } from "@/lib/price";
import { getOption } from "@/lib/catalog";
import { revalidatePath } from "next/cache";
import { adminPageSize, type OrderStatusFilter } from "@/lib/admin-http";
import { summarizePaidSales, type SalesRange } from "@/lib/admin-sales";
import { prisma } from "@/lib/db";
import { emailConfigured, sendTransactionalEmail } from "@/lib/email";
import { decrementPaidStock } from "@/lib/stock-db";
import { syncPartner } from "@/lib/partner-store";
import { isListed } from "@/lib/catalog";
import { lotForSku } from "@/lib/lots";
import { buildShippingNotice, shippingEmailPlan } from "@/lib/shipping-notice";

const userSelect = { id: true, email: true, name: true, phone: true, firstName: true, lastName: true } as const;

async function onlyAdmin() {
  if (!(await requireAdmin())) notFound();
}

function catalogSources(): InventorySource[] {
  return catalog.map((product) => ({
    name: product.name,
    listed: isListed(product),
    options: product.options.map((option) => ({
      sku: option.sku,
      size: option.size,
      pack: option.pack,
      price: option.price,
    })),
  }));
}

export async function listAdminOrders(status: OrderStatusFilter, page: number) {
  await onlyAdmin();
  const current = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const where = status === "all" ? {} : { status };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * adminPageSize,
      take: adminPageSize,
      select: {
        number: true,
        status: true,
        paymentMethod: true,
        email: true,
        shipName: true,
        totalCents: true,
        createdAt: true,
        fulfillmentStatus: true,
      },
    }),
    prisma.order.count({ where }),
  ]);
  return { orders, total, page: current, pageSize: adminPageSize, status };
}

export async function getAdminOrder(number: string) {
  await onlyAdmin();
  return prisma.order.findUnique({ where: { number }, include: { lines: true } });
}

export async function listAdminCustomers() {
  await onlyAdmin();
  const [users, orders] = await Promise.all([
    prisma.user.findMany({ select: userSelect }),
    prisma.order.findMany({
      select: { email: true, shipName: true, phone: true, status: true, totalCents: true, createdAt: true, userId: true },
    }),
  ]);
  return buildCustomerRows(users, orders);
}

export async function getAdminCustomer(rawEmail: string) {
  await onlyAdmin();
  const email = normalizeEmail(rawEmail);
  if (!email) return null;
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: userSelect,
  });
  const orders = await prisma.order.findMany({
    where: {
      OR: [{ email: { equals: email, mode: "insensitive" } }, ...(user ? [{ userId: user.id }] : [])],
    },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  });
  if (!user && orders.length === 0) return null;
  const paid = orders.filter((order) => order.status === "paid");
  const name = user?.name?.trim() || [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || orders.find((order) => order.shipName.trim())?.shipName.trim() || "";
  return {
    summary: {
      email,
      name,
      phone: user?.phone?.trim() || orders.find((order) => order.phone.trim())?.phone.trim() || "",
      orderCount: orders.length,
      paidCents: paid.reduce((sum, order) => sum + order.totalCents, 0),
      lastOrderAt: orders[0]?.createdAt ?? null,
    },
    orders,
  };
}

export async function adminSales(range: SalesRange) {
  await onlyAdmin();
  const orders = await prisma.order.findMany({
    where: { status: "paid" },
    select: { status: true, totalCents: true, createdAt: true },
  });
  return summarizePaidSales(orders, range);
}

export async function listAdminInventory() {
  await onlyAdmin();
  const saved = await prisma.inventoryItem.findMany();
  return inventoryRows(catalogSources(), saved, lotForSku);
}

export async function saveAdminInventory(sku: string, onHand: number, threshold: number, compareRaw?: string, priceRaw?: string) {
  await onlyAdmin();
  if (!sellableSkuSet(catalogSources()).has(sku)) return { ok: false as const, error: "invalid" as const };
  if (!Number.isInteger(onHand) || onHand < 0 || !Number.isInteger(threshold) || threshold < 0) return { ok: false as const, error: "invalid" as const };
  const codePrice = getOption(sku)?.option.price ?? null;
  const parsedPrice = priceRaw == null ? null : parseSellingPrice(priceRaw);
  if (parsedPrice && !parsedPrice.ok) return { ok: false as const, error: "price" as const };
  const storedPrice = parsedPrice?.ok ? overrideToStore(codePrice, parsedPrice.cents) : undefined;
  const existing = storedPrice === undefined ? await prisma.inventoryItem.findUnique({ where: { sku }, select: { priceCents: true } }) : null;
  const selling = effectivePrice(codePrice, storedPrice !== undefined ? storedPrice : existing?.priceCents);
  const compare = compareRaw == null ? null : parseCompareAt(selling, compareRaw);
  if (compare && !compare.ok) return { ok: false as const, error: "compare" as const };
  await prisma.inventoryItem.upsert({
    where: { sku },
    create: {
      sku,
      onHand,
      lowStockThreshold: threshold,
      compareAtCents: compare?.ok ? compare.cents : null,
      priceCents: storedPrice === undefined ? null : storedPrice,
    },
    update: {
      onHand,
      lowStockThreshold: threshold,
      ...(storedPrice !== undefined ? { priceCents: storedPrice } : {}),
      ...(compare?.ok ? { compareAtCents: compare.cents } : {}),
    },
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function markOrderPaid(number: string) {
  await onlyAdmin();
  const order = await prisma.order.findUnique({ where: { number }, include: { lines: true } });
  if (!order) return { ok: false as const, status: 404 as const };
  if (order.status === "paid") return { ok: true as const, already: true as const };
  if (!["pending_zelle", "pending_bank", "pending_crypto"].includes(order.status)) {
    return { ok: false as const, status: 400 as const };
  }
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "paid", paymentFailureReason: "" },
    });
    await decrementPaidStock(tx, order.lines);
  });
  if (order.partnerId) await syncPartner(order.partnerId);
  return { ok: true as const, already: false as const };
}

export async function markOrderShipped(number: string, carrierInput: string, trackingInput: string) {
  await onlyAdmin();
  const carrier = carrierInput.trim();
  const trackingNumber = trackingInput.trim();
  if (!carrier || !trackingNumber) return { ok: false as const, status: 400 as const };
  const order = await prisma.order.findUnique({ where: { number }, include: { lines: true } });
  if (!order) return { ok: false as const, status: 404 as const };
  await prisma.order.update({
    where: { id: order.id },
    data: {
      fulfillmentStatus: "shipped",
      carrier,
      trackingNumber,
      shippedAt: order.shippedAt ?? new Date(),
    },
  });
  const plan = shippingEmailPlan({
    shippingEmailSentAt: order.shippingEmailSentAt,
    emailConfigured: emailConfigured(),
  });
  if (plan !== "send") return { ok: true as const, emailSent: false, emailState: plan };
  const claimed = await prisma.order.updateMany({
    where: { id: order.id, shippingEmailSentAt: null },
    data: { shippingEmailSentAt: new Date() },
  });
  if (claimed.count !== 1) return { ok: true as const, emailSent: false, emailState: "already" as const };
  const notice = buildShippingNotice({
    orderNumber: order.number,
    carrier,
    trackingNumber,
    lines: order.lines.map((line) => ({ name: line.name, size: line.size, quantity: line.quantity })),
  });
  try {
    const delivery = await sendTransactionalEmail({
      to: order.email,
      subject: notice.subject,
      html: notice.html,
      text: notice.text,
    });
    if (!delivery.sent) {
      await prisma.order.update({ where: { id: order.id }, data: { shippingEmailSentAt: null } });
      return { ok: true as const, emailSent: false, emailState: "unconfigured" as const };
    }
    return { ok: true as const, emailSent: true, emailState: "sent" as const };
  } catch {
    await prisma.order.update({ where: { id: order.id }, data: { shippingEmailSentAt: null } });
    return { ok: true as const, emailSent: false, emailState: "unconfigured" as const };
  }
}

export function readPage(value: string | undefined) {
  const page = Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}
