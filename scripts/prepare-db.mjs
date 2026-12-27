import { spawnSync } from "node:child_process";

const pooled = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL || "";
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || pooled;

if (!pooled) {
  console.log("No DATABASE_URL set. Skipping prisma db push. Pages still build.");
  process.exit(0);
}

process.env.DATABASE_URL = pooled;
process.env.DATABASE_URL_UNPOOLED = direct;

const result = spawnSync("npx", ["prisma", "db", "push", "--skip-generate"], {
  stdio: "inherit",
  env: { ...process.env, CI: "1" },
});

if (result.status) process.exit(result.status);
const promotion = spawnSync("node", ["scripts/promote-full-prices.mjs"], { stdio: "inherit", env: process.env });
if (promotion.status) process.exit(promotion.status);
const removal = spawnSync("node", ["scripts/remove-test-partner.mjs"], { stdio: "inherit", env: process.env });
process.exit(removal.status ?? 1);
