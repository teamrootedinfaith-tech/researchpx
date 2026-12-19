import { createHash } from "node:crypto";
// @ts-expect-error TS5097 the .ts suffix is for the node test runner.
import { normalizePhone } from "./phone.ts";

export const X_PIXEL_ID = "ro1qa";

export type XIdentifierInput = {
  twclid?: string | null;
  email?: string | null;
  phone?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type XConversionInput = {
  eventId: string;
  conversionId: string;
  eventSourceUrl?: string | null;
  conversionTime?: string;
  identifiers: XIdentifierInput;
};

export function sha256Hex(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return "";
  return sha256Hex(normalized);
}

export function hashPhone(phone: string) {
  const e164 = normalizePhone(phone);
  if (!e164) return "";
  return sha256Hex(e164);
}

/** One identifier object. Empty fields are omitted. Returns null when nothing usable is present. */
export function conversionIdentifiers(input: XIdentifierInput) {
  const twclid = input.twclid?.trim() || "";
  const hashed_email = input.email ? hashEmail(input.email) : "";
  const hashed_phone_number = input.phone ? hashPhone(input.phone) : "";
  const ip_address = input.ipAddress?.trim() || "";
  const user_agent = input.userAgent?.trim() || "";
  const identifiers: {
    twclid?: string;
    hashed_email?: string;
    hashed_phone_number?: string;
    ip_address?: string;
    user_agent?: string;
  } = {};
  if (twclid) identifiers.twclid = twclid;
  if (hashed_email) identifiers.hashed_email = hashed_email;
  if (hashed_phone_number) identifiers.hashed_phone_number = hashed_phone_number;
  if (ip_address && user_agent) {
    identifiers.ip_address = ip_address;
    identifiers.user_agent = user_agent;
  }
  if (!identifiers.twclid && !identifiers.hashed_email && !identifiers.hashed_phone_number && !(identifiers.ip_address && identifiers.user_agent)) {
    return null;
  }
  return identifiers;
}

export function buildXConversionBody(input: XConversionInput) {
  const identifiers = conversionIdentifiers(input.identifiers);
  if (!identifiers || !input.eventId.trim() || !input.conversionId.trim()) return null;
  return {
    conversions: [
      {
        conversion_time: input.conversionTime ?? new Date().toISOString(),
        event_id: input.eventId.trim(),
        event_source_url: input.eventSourceUrl?.trim() || "",
        conversion_id: input.conversionId.trim(),
        identifiers: [identifiers],
      },
    ],
  };
}
