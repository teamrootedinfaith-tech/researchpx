/** Browser X pixel events. Each call is a no-op until its public event id is set. */

type XPayload = {
  value?: number;
  currency?: "USD";
  contents?: { content_id: string; content_name: string; content_price?: number; num_items?: number }[];
};

const queued: { eventId: string; payload: XPayload }[] = [];

function eventId(raw: string | undefined) {
  const id = raw?.trim() ?? "";
  return /^tw-ro1qa-[A-Za-z0-9_-]+$/.test(id) ? id : "";
}

function send(eventIdValue: string, payload: XPayload) {
  if (!eventIdValue || typeof window === "undefined") return;
  const twq = window.twq;
  if (typeof twq !== "function") {
    queued.push({ eventId: eventIdValue, payload });
    return;
  }
  twq("event", eventIdValue, payload);
}

export function flushXEvents() {
  if (typeof window === "undefined" || typeof window.twq !== "function") return;
  const batch = queued.splice(0, queued.length);
  for (const item of batch) window.twq("event", item.eventId, item.payload);
}

export function trackXContentView(line: { slug: string; name: string; price: number | null }) {
  send(eventId(process.env.NEXT_PUBLIC_X_CONTENT_VIEW_EVENT_ID), {
    currency: "USD",
    ...(line.price != null ? { value: line.price } : {}),
    contents: [{ content_id: line.slug, content_name: line.name, ...(line.price != null ? { content_price: line.price } : {}), num_items: 1 }],
  });
}

export function trackXAddToCart(line: { slug: string; name: string; quantity: number; price: number | null }) {
  const value = line.price == null ? undefined : line.price * line.quantity;
  send(eventId(process.env.NEXT_PUBLIC_X_ADD_TO_CART_EVENT_ID), {
    currency: "USD",
    ...(value != null ? { value } : {}),
    contents: [{ content_id: line.slug, content_name: line.name, ...(line.price != null ? { content_price: line.price } : {}), num_items: line.quantity }],
  });
}

export function trackXInitiateCheckout(value: number) {
  send(eventId(process.env.NEXT_PUBLIC_X_INITIATE_CHECKOUT_EVENT_ID), { value, currency: "USD" });
}

declare global {
  interface Window {
    twq?: ((command: string, ...args: unknown[]) => void) & { version?: string; queue?: unknown[] };
  }
}
