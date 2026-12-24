"use server";

import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { markOrderPaid, markOrderShipped, saveAdminInventory } from "@/lib/admin-store";

export async function markPaidAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const number = String(formData.get("number") || "");
  const result = await markOrderPaid(number);
  if (!result.ok) {
    if (result.status === 400) redirect(`/admin/orders/${encodeURIComponent(number)}/?notice=unpaid`);
    notFound();
  }
  redirect(`/admin/orders/${encodeURIComponent(number)}/?notice=${result.already ? "already-paid" : "paid"}`);
}

export async function markShippedAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const number = String(formData.get("number") || "");
  const result = await markOrderShipped(number, String(formData.get("carrier") || ""), String(formData.get("trackingNumber") || ""));
  if (!result.ok) {
    if (result.status === 400) redirect(`/admin/orders/${encodeURIComponent(number)}/?notice=missing`);
    notFound();
  }
  redirect(`/admin/orders/${encodeURIComponent(number)}/?notice=${result.emailState}`);
}

export async function saveInventoryAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const sku = String(formData.get("sku") || "");
  const onHand = Number(formData.get("onHand"));
  const threshold = Number(formData.get("threshold"));
  const saved = await saveAdminInventory(sku, onHand, threshold, String(formData.get("compareAt") ?? ""), String(formData.get("price") ?? ""));
  redirect(`/admin/inventory/?notice=${saved.ok ? "stock" : saved.error === "price" ? "price" : saved.error === "compare" ? "compare" : "invalid"}`);
}
