"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { requestPayout, savePayoutProfile, setPartnerActive } from "@/lib/partner-store";

export async function toggleCodeAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in/?next=/partners/desk/");
  const active = formData.get("active") === "true";
  await setPartnerActive(user.id, active);
  redirect("/partners/desk/?tab=codes");
}

export async function savePayoutAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in/?next=/partners/desk/?tab=payouts");
  const terms = ["ruo", "claims", "disclose", "self", "accurate", "taxes", "updates"].every((key) => formData.get(key) === "on");
  const result = await savePayoutProfile(user.id, {
    method: String(formData.get("method") || ""),
    detail: String(formData.get("detail") || ""),
    terms,
  });
  redirect(`/partners/desk/?tab=payouts&notice=${result.ok ? "saved" : "error"}`);
}

export async function requestPayoutAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in/?next=/partners/desk/?tab=payouts");
  const result = await requestPayout(user.id);
  redirect(`/partners/desk/?tab=payouts&notice=${result.ok ? "requested" : "error"}`);
}
