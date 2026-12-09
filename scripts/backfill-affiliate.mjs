import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL && !process.env.POSTGRES_URL) {
  console.log("No database URL. Skipping affiliate backfill.");
  process.exit(0);
}

const prisma = new PrismaClient();
const partners = await prisma.partner.findMany({ include: { codes: true } });
const codes = new Map();
for (const partner of partners) {
  codes.set(partner.code.trim().toUpperCase(), { id: partner.id, code: partner.code.trim().toUpperCase() });
  for (const extra of partner.codes) {
    if (!extra.active) continue;
    codes.set(extra.code.trim().toUpperCase(), { id: partner.id, code: extra.code.trim().toUpperCase() });
  }
}
const orders = await prisma.order.findMany({
  where: { partnerId: "" },
  select: { id: true, promoCode: true, partnerCode: true },
});
let updated = 0;
for (const order of orders) {
  const raw = (order.partnerCode || order.promoCode || "").trim().toUpperCase();
  const match = codes.get(raw);
  if (!match) continue;
  await prisma.order.update({
    where: { id: order.id },
    data: { partnerId: match.id, partnerCode: match.code },
  });
  updated += 1;
}
console.log(`AFFILIATE_BACKFILL ${updated}`);
await prisma.$disconnect();
