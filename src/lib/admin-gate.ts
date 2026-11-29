export function parseAdminEmails(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined, raw: string | undefined = process.env.ADMIN_EMAILS) {
  const list = parseAdminEmails(raw);
  if (!email || list.length === 0) return false;
  return list.includes(email.trim().toLowerCase());
}
