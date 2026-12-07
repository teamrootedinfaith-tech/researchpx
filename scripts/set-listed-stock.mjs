import { PrismaClient } from "@prisma/client";

/** Absolute on-hand counts for the listed 1-vial SKUs. Missing rows are created; other SKUs are left alone. */
const counts = {
  "PX-3-RT_10mg": 20,
  "PX-3-RT_30mg": 20,
  "PX-2-TZ_10mg": 20,
  "PX-2-TZ_30mg": 20,
  glow: 10,
  klow: 10,
  wolv: 10,
  "NAD+_500mg": 20,
};

if (!process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL && !process.env.POSTGRES_URL) {
  console.log("No database URL. Skipping stock update.");
  process.exit(0);
}

const prisma = new PrismaClient();
const skus = Object.keys(counts);
const beforeRows = await prisma.inventoryItem.findMany({
  where: { sku: { in: skus } },
  select: { sku: true, onHand: true },
});
const before = Object.fromEntries(beforeRows.map((row) => [row.sku, row.onHand]));

for (const [sku, onHand] of Object.entries(counts)) {
  await prisma.inventoryItem.upsert({
    where: { sku },
    create: { sku, onHand },
    update: { onHand },
  });
}

const afterRows = await prisma.inventoryItem.findMany({
  where: { sku: { in: skus } },
  select: { sku: true, onHand: true },
});
const after = Object.fromEntries(afterRows.map((row) => [row.sku, row.onHand]));
const report = skus.map((sku) => ({
  sku,
  before: Object.hasOwn(before, sku) ? before[sku] : null,
  after: after[sku],
}));
console.log(`STOCK_SET ${JSON.stringify(report)}`);
await prisma.$disconnect();
