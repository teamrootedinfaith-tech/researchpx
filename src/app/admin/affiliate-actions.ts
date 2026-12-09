"use server";

import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { addAffiliateCode, attachAffiliate, recordAffiliatePayout, saveAffiliate, setCodeActive } from "@/lib/affiliate-store";

async function gate() {
  const admin = await requireAdmin();
  if (!admin) notFound();
}

export async function createAffiliateAction(formData: FormData) {
  await gate();
  const saved = await attachAffiliate({
    email: String(formData.get("email") || ""),
    displayName: String(formData.get("name") || ""),
    code: String(formData.get("code") || ""),
  });
  if (!saved.ok) redirect(`/admin/affiliates/?notice=${encodeURIComponent(saved.error)}`);
  redirect(`/admin/affiliates/${saved.id}/`);
}

export async function saveAffiliateAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const saved = await saveAffiliate(id, {
    displayName: String(formData.get("name") || ""),
    status: String(formData.get("status") || ""),
    percent: String(formData.get("percent") || ""),
  });
  redirect(`/admin/affiliates/${id}/?notice=${saved.ok ? "saved" : "invalid"}`);
}

export async function addCodeAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const saved = await addAffiliateCode(id, String(formData.get("code") || ""));
  redirect(`/admin/affiliates/${id}/?notice=${saved.ok ? "saved" : "invalid"}`);
}

export async function codeActiveAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const partnerId = String(formData.get("partnerId") || "");
  await setCodeActive(id, formData.get("active") === "yes");
  redirect(`/admin/affiliates/${partnerId}/`);
}

export async function payoutAction(formData: FormData) {
  await gate();
  const id = String(formData.get("id") || "");
  const saved = await recordAffiliatePayout(id, String(formData.get("amount") || ""), String(formData.get("note") || ""));
  redirect(`/admin/affiliates/${id}/?notice=${saved.ok ? "paid" : "invalid"}`);
}
