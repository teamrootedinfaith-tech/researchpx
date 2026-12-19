/** First-party copy of the X click id from the landing URL. The pixel id itself is not stored here. */
export const TWCLID_COOKIE = "rpx_twclid";
export const TWCLID_STORAGE = "rpx.twclid";

export function readTwclidParam(search: string) {
  const value = new URLSearchParams(search).get("twclid")?.trim() ?? "";
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(value)) return "";
  return value;
}

export function requestClick(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "";
  return {
    twclid: twclidFromCookieHeader(request.headers.get("cookie")),
    ipAddress: forwarded,
    userAgent: request.headers.get("user-agent") ?? "",
  };
}

export function twclidFromCookieHeader(header: string | null) {
  if (!header) return "";
  const parts = header.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${TWCLID_COOKIE}=`));
  if (!match) return "";
  try {
    return readTwclidParam(`?twclid=${decodeURIComponent(match.slice(TWCLID_COOKIE.length + 1))}`);
  } catch {
    return "";
  }
}
