import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withDb } from "@/lib/db-error";

const numbers = ["RPX-20261129-B5U6", "RPX-20261129-OZYU"];

async function cleanup() {
  const orders = await prisma.order.findMany({
    where: { number: { in: numbers } },
    select: { id: true, number: true, status: true, stripePaymentIntentId: true },
  });
  const report = [];
  for (const order of orders) {
    if (order.status === "paid" || order.stripePaymentIntentId) {
      report.push({
        number: order.number,
        deleted: false,
        status: order.status,
        hasPaymentIntent: Boolean(order.stripePaymentIntentId),
      });
      continue;
    }
    const lines = await prisma.orderLine.deleteMany({ where: { orderId: order.id } });
    await prisma.order.delete({ where: { id: order.id } });
    report.push({ number: order.number, deleted: true, status: order.status, lines: lines.count });
  }
  const remaining = await prisma.order.findMany({
    where: { number: { in: numbers } },
    select: { number: true },
  });
  return NextResponse.json({ report, remaining: remaining.map((order) => order.number) });
}

export const POST = withDb("checkout", cleanup);
