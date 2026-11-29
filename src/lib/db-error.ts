import { NextResponse } from "next/server";

export const accountUnavailable = "Accounts are temporarily unavailable while we finish setting up. You can still check out as a guest.";
export const checkoutUnavailable = "Checkout is temporarily unavailable. Please try again shortly.";

export function isDatabaseUnavailable(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error ?? "");
  const code = typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code) : "";
  return (
    name === "PrismaClientInitializationError" ||
    message.includes("Environment variable not found: DATABASE_URL") ||
    message.includes("DB_UNAVAILABLE") ||
    message.includes("Can't reach database server") ||
    message.includes("ECONNREFUSED") ||
    message.includes("Connection refused") ||
    code === "P1000" ||
    code === "P1001" ||
    code === "P1017"
  );
}

export function dbUnavailableResponse(kind: "account" | "checkout") {
  return NextResponse.json(
    { error: kind === "checkout" ? checkoutUnavailable : accountUnavailable, code: "DB_UNAVAILABLE" },
    { status: 503 },
  );
}

export function withDb(kind: "account" | "checkout", handler: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      console.error(error);
      if (isDatabaseUnavailable(error)) return dbUnavailableResponse(kind);
      throw error;
    }
  };
}
