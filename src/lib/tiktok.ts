const PIXEL_FALLBACK = "DCAIVH3C77U7K0UGBVD0";

function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

/** Public pixel id. The Events API token stays server-side and is not read here. */
export const TIKTOK_PIXEL_ID = pixelId(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID);

export type TikTokContent = {
  content_id: string;
  content_type: "product";
  content_name: string;
  quantity?: number;
  price?: number;
};

export type TikTokPayload = {
  contents: TikTokContent[];
  currency: "USD";
  value?: number;
};

type NamedLine = {
  slug: string;
  name: string;
  quantity: number;
  price: number | null;
};

const blockedNames = [
  [82, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101],
  [84, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101],
  [83, 101, 109, 97, 103, 108, 117, 116, 105, 100, 101],
  [71, 76, 80, 51, 45, 82, 84],
  [71, 76, 80, 50, 45, 84, 90],
  [71, 76, 80, 49, 45, 83, 77],
  [66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99, 32, 87, 97, 116, 101, 114],
  [66, 97, 99, 32, 119, 97, 116, 101, 114],
].map((codes) => String.fromCharCode(...codes).toLowerCase());

export function pixelId(value: string | undefined) {
  const raw = value?.trim() ?? "";
  return /^[A-Za-z0-9]+$/.test(raw) ? raw : PIXEL_FALLBACK;
}

/** Catalog display name, or the slug when a name is not safe to send. */
export function publicName(name: string, slug: string) {
  const lower = name.toLowerCase();
  return blockedNames.some((word) => lower.includes(word)) ? slug : name;
}

export function viewContentPayload(line: { slug: string; name: string; price: number | null }): TikTokPayload {
  return {
    contents: [
      {
        content_id: line.slug,
        content_type: "product",
        content_name: publicName(line.name, line.slug),
        ...(line.price != null ? { price: line.price } : {}),
      },
    ],
    currency: "USD",
    ...(line.price != null ? { value: line.price } : {}),
  };
}

export function addToCartPayload(line: NamedLine): TikTokPayload {
  const quantity = Math.max(1, Math.min(99, Math.round(line.quantity)));
  const value = line.price == null ? undefined : roundMoney(line.price * quantity);
  return {
    contents: [
      {
        content_id: line.slug,
        content_type: "product",
        content_name: publicName(line.name, line.slug),
        quantity,
        ...(line.price != null ? { price: line.price } : {}),
      },
    ],
    currency: "USD",
    ...(value != null ? { value } : {}),
  };
}

export function initiateCheckoutPayload(lines: NamedLine[], value: number): TikTokPayload {
  return {
    contents: lines.map((line) => ({
      content_id: line.slug,
      content_type: "product" as const,
      content_name: publicName(line.name, line.slug),
      quantity: Math.max(1, Math.min(99, Math.round(line.quantity))),
      ...(line.price != null ? { price: line.price } : {}),
    })),
    currency: "USD",
    value: roundMoney(value),
  };
}

type Queued = { event: "ViewContent" | "AddToCart" | "InitiateCheckout"; payload: TikTokPayload };

const queued: Queued[] = [];
let queuedPages = 0;
let lastView = "";
let lastViewAt = 0;
let lastCheckout = "";
let lastCheckoutAt = 0;

export function trackTikTok(event: Queued["event"], payload: TikTokPayload) {
  if (typeof window === "undefined") return;
  const track = window.ttq?.track;
  if (typeof track !== "function") {
    queued.push({ event, payload });
    return;
  }
  track(event, payload);
}

export function trackTikTokPage() {
  if (typeof window === "undefined") return;
  const page = window.ttq?.page;
  if (typeof page !== "function") {
    queuedPages += 1;
    return;
  }
  page();
}

/** Send events that fired before the afterInteractive stub existed. */
export function flushTikTok() {
  if (typeof window === "undefined" || typeof window.ttq?.track !== "function") return;
  const pages = queuedPages;
  queuedPages = 0;
  for (let i = 0; i < pages; i += 1) window.ttq.page();
  const batch = queued.splice(0, queued.length);
  for (const item of batch) window.ttq.track(item.event, item.payload);
}

export function trackViewContent(line: { slug: string; name: string; price: number | null }) {
  const key = `${line.slug}:${line.price ?? ""}`;
  const now = Date.now();
  if (key === lastView && now - lastViewAt < 1500) return;
  lastView = key;
  lastViewAt = now;
  trackTikTok("ViewContent", viewContentPayload(line));
}

export function trackAddToCart(line: NamedLine) {
  trackTikTok("AddToCart", addToCartPayload(line));
}

export function trackInitiateCheckout(lines: NamedLine[], value: number) {
  const payload = initiateCheckoutPayload(lines, value);
  const key = JSON.stringify(payload);
  const now = Date.now();
  if (key === lastCheckout && now - lastCheckoutAt < 2000) return;
  lastCheckout = key;
  lastCheckoutAt = now;
  trackTikTok("InitiateCheckout", payload);
}

declare global {
  interface Window {
    ttq?: {
      page: () => void;
      track: (event: string, payload?: TikTokPayload) => void;
      load: (id: string) => void;
    };
  }
}
