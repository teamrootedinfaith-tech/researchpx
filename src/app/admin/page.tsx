import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminIndex() {
  const admin = await requireAdmin();
  if (!admin) notFound();
  redirect("/admin/orders/");
}
