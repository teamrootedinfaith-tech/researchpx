"use server";

import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { markPayoutPaid, saveProductCost, saveShippingCost, setCommissionStatus, setPartnerStatus, setRateOverride } from "@/lib/partner-store";

async function gate() {
  const admin = await requireAdmin();
  if (!admin) notFound();
}

export async function partnerStatusAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const status = formData.get("status") === "suspended" ? "suspended" : "active";
  await setPartnerStatus(id, status);
  redirect("/admin/partners/?notice=saved");
}

export async function rateOverrideAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const saved = await setRateOverride(id, String(formData.get("percent") || ""));
  redirect(`/admin/partners/${id}/?notice=${saved.ok ? "saved" : "invalid"}`);
}

export async function commissionAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const partnerId = String(formData.get("partnerId") || "");
  const status = formData.get("status") === "reversed" ? "reversed" : "approved";
  await setCommissionStatus(id, status);
  redirect(`/admin/partners/${partnerId}/?notice=saved`);
}

export async function payoutPaidAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const partnerId = String(formData.get("partnerId") || "");
  await markPayoutPaid(id);
  redirect(`/admin/partners/${partnerId}/?notice=paid`);
}

export async function costAction(formData: FormData) {
  await gate();
  await saveProductCost(String(formData.get("sku") || ""), String(formData.get("dollars") || ""));
  redirect("/admin/costs/?notice=saved");
}

export async function shippingCostAction(formData: FormData) {
  await gate();
  await saveShippingCost(String(formData.get("dollars") || ""));
  redirect("/admin/costs/?notice=saved");
}
