import { getCurrentUser } from "@/lib/auth";
import { adminNotFound } from "@/lib/admin-http";
import { isAdminEmail, parseAdminEmails } from "@/lib/admin-gate";

export async function requireAdmin() {
  const list = parseAdminEmails(process.env.ADMIN_EMAILS);
  if (list.length === 0) return null;
  const user = await getCurrentUser();
  if (!isAdminEmail(user?.email, process.env.ADMIN_EMAILS)) return null;
  return user;
}

export async function denyUnlessAdmin() {
  const admin = await requireAdmin();
  if (!admin) return adminNotFound();
  return null;
}
