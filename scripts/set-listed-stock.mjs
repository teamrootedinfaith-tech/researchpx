import { PrismaClient } from "@prisma/client";

const keep = {
  "PX-3-RT_10mg": 20,
  "PX-3-RT_30mg": 20,
  "PX-2-TZ_10mg": 20,
  "PX-2-TZ_30mg": 20,
  glow: 10,
  klow: 10,
  wolv: 10,
  "NAD+_500mg": 20,
};

const priced = [
  "ghk1",
  "ghk2",
  "bpc",
  "BPC-157_5mg",
  "mots",
  "glow",
  "klow",
  "wolv",
  "Wolverine_20mg",
  "AOD-9604_5mg",
  "PX-H20_3mL",
  "PX-H20_10mL",
  "Cagri-Sema_Blend_5mg-5mg",
  "Cagrilitide_5mg",
  "CJC-1295_Ipamorelin_5mg-5mg",
  "CJC-1295_5mg",
  "DSIP_5mg",
  "Epithalon_10mg",
  "IGF1-LR3_1mg",
  "Ipamorelin_5mg",
  "KPV_10mg",
  "Melanotan_2_10mg",
  "NAD+_500mg",
  "Oxytocin_5mg",
  "PT-141_10mg",
  "PX-3-RT_10mg",
  "PX-3-RT_30mg",
  "Selank_5mg",
  "PX-1-SM_5mg",
  "PX-1-SM_10mg",
  "Semax_30mg",
  "Sermorelin_5mg",
  "SS-31_10mg",
  "TA-1_10mg",
  "TB-500_10mg",
  "Tesamorelin_10mg",
  "PX-2-TZ_10mg",
  "PX-2-TZ_30mg",
];

if (!process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL && !process.env.POSTGRES_URL) {
  console.log("No database URL. Skipping stock update.");
  process.exit(0);
}

const prisma = new PrismaClient();
const targets = new Map(priced.map((sku) => [sku, keep[sku] ?? 0]));
const existing = await prisma.inventoryItem.findMany({ select: { sku: true, onHand: true } });
for (const row of existing) {
  if (!targets.has(row.sku)) targets.set(row.sku, 0);
}
const before = Object.fromEntries(existing.map((row) => [row.sku, row.onHand]));
for (const [sku, onHand] of targets) {
  await prisma.inventoryItem.upsert({
    where: { sku },
    create: { sku, onHand },
    update: { onHand },
  });
}
const report = [...targets].map(([sku, after]) => ({
  sku,
  before: Object.hasOwn(before, sku) ? before[sku] : null,
  after,
}));
console.log(`STOCK_REPORT ${JSON.stringify(report)}`);
await prisma.$disconnect();
