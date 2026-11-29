import { PrismaClient } from "@prisma/client";

function adoptNeonEnv() {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL || "";
  }
  if (!process.env.DATABASE_URL_UNPOOLED) {
    process.env.DATABASE_URL_UNPOOLED = process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL || "";
  }
}

class DatabaseUnavailableError extends Error {
  constructor() {
    super("Environment variable not found: DATABASE_URL");
    this.name = "PrismaClientInitializationError";
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getClient() {
  adoptNeonEnv();
  if (!process.env.DATABASE_URL) throw new DatabaseUnavailableError();
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
