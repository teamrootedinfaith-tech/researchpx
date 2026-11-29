export function browserOrigin(request: Request) {
  const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const host = forwarded?.split(",")[0].trim();
  let proto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  if (!proto) proto = host && /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https";
  if (host) return `${proto}://${host}`;
  return new URL(request.url).origin;
}

export function publicSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function safeNextPath(value: string | null | undefined, fallback = "/checkout/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
