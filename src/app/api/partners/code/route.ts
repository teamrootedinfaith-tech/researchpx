import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { codeAvailability } from "@/lib/partner-store";

async function check(request: Request) {
  const code = new URL(request.url).searchParams.get("code") ?? "";
  const result = await codeAvailability(code);
  return NextResponse.json(result);
}

export const GET = withDb("account", check);
