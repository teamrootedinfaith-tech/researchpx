import "server-only";
import { buildXConversionBody, X_PIXEL_ID, type XConversionInput } from "@/lib/x-conversions";

const endpoint = `https://ads-api.x.com/12/measurement/conversions/${X_PIXEL_ID}`;

/** Posts one conversion. Skips when the token or a usable identifier is missing. */
export async function sendXConversion(input: XConversionInput) {
  const token = process.env.X_PIXEL_TOKEN?.trim() ?? "";
  const body = buildXConversionBody(input);
  if (!token || !body) return { ok: false as const, skipped: true as const };
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "X-Pixel-Token": token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, skipped: false as const, status: response.status };
}

/**
 * Purchase is sent only when X_PURCHASE_EVENT_ID holds the event id from X Ads.
 * conversionId should be the order number so it can match a browser pixel event.
 */
export async function sendPurchaseConversion(input: Omit<XConversionInput, "eventId">) {
  const eventId = process.env.X_PURCHASE_EVENT_ID?.trim() ?? "";
  if (!eventId) return { ok: false as const, skipped: true as const, reason: "missing_event_id" as const };
  return sendXConversion({ ...input, eventId });
}

export async function reportPurchase(input: Omit<XConversionInput, "eventId">) {
  try {
    return await sendPurchaseConversion(input);
  } catch (error) {
    console.error(error);
    return { ok: false as const, skipped: true as const, reason: "request_failed" as const };
  }
}
