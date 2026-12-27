import { PrismaClient } from "@prisma/client";

const pooled = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL || "";
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || pooled;

if (!pooled) {
  console.log("No DATABASE_URL set. Skipping full-price promotion.");
  process.exit(0);
}

process.env.DATABASE_URL = pooled;
process.env.DATABASE_URL_UNPOOLED = direct;

const prisma = new PrismaClient();

async function promote() {
  await prisma.$executeRawUnsafe(`ALTER TABLE "ShopSetting" ADD COLUMN IF NOT EXISTS "fullPricesReady" BOOLEAN NOT NULL DEFAULT false`);
  await prisma.$executeRawUnsafe(`
    INSERT INTO "ShopSetting" ("id", "fullPricesReady", "updatedAt")
    VALUES ('default', false, NOW())
    ON CONFLICT ("id") DO NOTHING
  `);

  const rows = await prisma.$queryRawUnsafe(`SELECT "fullPricesReady" FROM "ShopSetting" WHERE "id" = 'default'`);
  if (rows[0]?.fullPricesReady === true) {
    console.log("Full prices already promoted. Leaving Admin Pricing edits untouched.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`
      UPDATE "InventoryItem"
      SET "priceCents" = "compareAtCents", "compareAtCents" = NULL
      WHERE "compareAtCents" IS NOT NULL
        AND "compareAtCents" > COALESCE("priceCents", 0)
    `);
    await tx.$executeRawUnsafe(`
      UPDATE "InventoryItem"
      SET "compareAtCents" = NULL
      WHERE "compareAtCents" IS NOT NULL
    `);
    await tx.$executeRawUnsafe(`
      UPDATE "ShopSetting"
      SET "fullPricesReady" = true, "updatedAt" = NOW()
      WHERE "id" = 'default'
    `);
  });

  console.log("Promoted sale InventoryItem rows to full prices and cleared compare-at.");
}

try {
  await promote();
} finally {
  await prisma.$disconnect();
}
