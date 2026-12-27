"use client";

import { getOption } from "@/lib/catalog";
import { applyB1g3 } from "@/lib/quote";
import { canSubscribe, isCadence, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { trackAddToCart } from "@/lib/tiktok";
import { trackXAddToCart } from "@/lib/x-events";
import { useStock } from "@/components/stock-provider";
import { stockLabel } from "@/lib/stock-label";
import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from "react";

const BAG_KEY = "researchpx.bag";
const SUB_KEY = "researchpx.subs";
const ELIGIBLE_KEY = "researchpx.eligible";

type Bag = Record<string, number>;
export type SubscriptionLine = { sku: string; quantity: number; cadence: Cadence };
type PendingAdd = { sku: string; quantity: number };
type CartSnapshot = { bag: Bag; subs: SubscriptionLine[]; eligible: boolean };

const emptyBag: Bag = {};
const emptySubs: SubscriptionLine[] = [];
const serverCart: CartSnapshot = { bag: emptyBag, subs: emptySubs, eligible: false };
let cartSnapshot: CartSnapshot = serverCart;
let cartHydrated = false;
const cartListeners = new Set<() => void>();

function readBag(): Bag {
  try {
    const saved = JSON.parse(localStorage.getItem(BAG_KEY) || "{}") as Record<string, unknown>;
    const next: Bag = {};
    for (const [sku, quantity] of Object.entries(saved)) {
      if (
        getOption(sku)?.option.price != null &&
        Number.isInteger(quantity) &&
        (quantity as number) > 0 &&
        (quantity as number) <= 99
      ) {
        next[sku] = quantity as number;
      }
    }
    return next;
  } catch {
    return {};
  }
}

function readSubs(): SubscriptionLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(SUB_KEY) || "[]") as unknown;
    if (!Array.isArray(saved)) return [];
    const next: SubscriptionLine[] = [];
    for (const item of saved) {
      if (!item || typeof item !== "object") continue;
      const line = item as { sku?: unknown; quantity?: unknown; cadence?: unknown };
      if (typeof line.sku !== "string" || !canSubscribe(line.sku) || !isCadence(line.cadence)) continue;
      if (!Number.isInteger(line.quantity) || (line.quantity as number) < 1 || (line.quantity as number) > 99) continue;
      next.push({ sku: line.sku, quantity: line.quantity as number, cadence: line.cadence });
    }
    return next;
  } catch {
    return [];
  }
}

function emitCart() {
  cartListeners.forEach((listener) => listener());
}

function ensureCart() {
  if (cartHydrated || typeof window === "undefined") return;
  cartHydrated = true;
  const bag = readBag();
  const subs = readSubs();
  cartSnapshot = {
    bag: Object.keys(bag).length ? bag : emptyBag,
    subs: subs.length ? subs : emptySubs,
    eligible: localStorage.getItem(ELIGIBLE_KEY) === "yes",
  };
}

function subscribeCart(listener: () => void) {
  cartListeners.add(listener);
  return () => cartListeners.delete(listener);
}

function getCartSnapshot() {
  ensureCart();
  return cartSnapshot;
}

function getCartServerSnapshot() {
  return serverCart;
}

function getCartHydrated() {
  ensureCart();
  return cartHydrated;
}

function getCartHydratedServer() {
  return false;
}

function updateCart(next: CartSnapshot) {
  cartSnapshot = next;
  localStorage.setItem(BAG_KEY, JSON.stringify(next.bag));
  localStorage.setItem(SUB_KEY, JSON.stringify(next.subs));
  if (next.eligible) localStorage.setItem(ELIGIBLE_KEY, "yes");
  else localStorage.removeItem(ELIGIBLE_KEY);
  emitCart();
}

type CartContextValue = {
  bag: Bag;
  subscriptions: SubscriptionLine[];
  count: number;
  subtotal: number;
  b1g3: ReturnType<typeof applyB1g3>;
  eligible: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  gateOpen: boolean;
  setGateOpen: (open: boolean) => void;
  requestAdd: (sku: string, quantity?: number) => void;
  requestSubscribe: (sku: string, cadence: Cadence) => void;
  setQuantity: (sku: string, quantity: number) => void;
  setSubscriptionQuantity: (sku: string, cadence: Cadence, quantity: number) => void;
  remove: (sku: string) => void;
  removeSubscription: (sku: string, cadence: Cadence) => void;
  clear: () => void;
  confirmEligibility: () => void;
  resetEligibility: () => void;
  stockNotice: string;
};

const CartContext = createContext<CartContextValue | null>(null);

function snapshotLines(snapshot: CartSnapshot) {
  return [
    ...Object.entries(snapshot.bag).map(([sku, quantity]) => ({ sku, quantity })),
    ...snapshot.subs.map((line) => ({ sku: line.sku, quantity: line.quantity })),
  ];
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { bag, subs, eligible } = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const stock = useStock();
  const [cartOpen, setCartOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [stockNotice, setStockNotice] = useState("");
  const pending = useRef<PendingAdd | null>(null);

  const allow = useCallback(async (lines: { sku: string; quantity: number }[]) => {
    const labeled = lines.map((line) => ({ ...line, label: stockLabel(line.sku) }));
    if (stock.ready) {
      const local = stock.issue(labeled);
      if (local) {
        setStockNotice(local);
        setCartOpen(true);
        return false;
      }
    }
    const response = await fetch("/api/cart/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: labeled }),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setStockNotice(body?.error || "That item is out of stock.");
      setCartOpen(true);
      return false;
    }
    setStockNotice("");
    return true;
  }, [stock]);

  const add = useCallback((sku: string, quantity: number) => {
    const current = getCartSnapshot().bag;
    updateCart({
      ...getCartSnapshot(),
      bag: { ...current, [sku]: Math.min(99, (current[sku] ?? 0) + quantity) },
    });
  }, []);

  const requestAdd = useCallback(
    (sku: string, quantity = 1) => {
      const safeQuantity = Math.max(1, Math.min(99, quantity));
      const current = getCartSnapshot();
      const bag = { ...current.bag, [sku]: Math.min(99, (current.bag[sku] ?? 0) + safeQuantity) };
      void allow(snapshotLines({ ...current, bag })).then((ok) => {
        if (!ok) return;
        add(sku, safeQuantity);
        setCartOpen(true);
        const match = getOption(sku);
        if (match) {
          const line = { slug: match.product.slug, name: match.product.name, quantity: safeQuantity, price: match.option.price };
          trackAddToCart(line);
          trackXAddToCart(line);
        }
      });
    },
    [add, allow],
  );

  const requestSubscribe = useCallback((sku: string, cadence: Cadence) => {
    if (!canSubscribe(sku)) return;
    const current = getCartSnapshot();
    const existing = current.subs.find((line) => line.sku === sku && line.cadence === cadence);
    const nextSubs = existing
      ? current.subs.map((line) => (line.sku === sku && line.cadence === cadence ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line))
      : [...current.subs, { sku, quantity: 1, cadence }];
    void allow(snapshotLines({ ...current, subs: nextSubs })).then((ok) => {
      if (!ok) return;
      updateCart({ ...getCartSnapshot(), subs: nextSubs });
      setCartOpen(true);
      const match = getOption(sku);
      if (match && match.option.price != null) {
        const line = {
          slug: match.product.slug,
          name: match.product.name,
          quantity: 1,
          price: subscribeUnitPrice(match.option.price),
        };
        trackAddToCart(line);
        trackXAddToCart(line);
      }
    });
  }, [allow]);

  const confirmEligibility = useCallback(() => {
    updateCart({ ...getCartSnapshot(), eligible: true });
    setGateOpen(false);
    if (pending.current) {
      const queued = pending.current;
      add(queued.sku, queued.quantity);
      pending.current = null;
      setCartOpen(true);
      const match = getOption(queued.sku);
      if (match) {
        const line = { slug: match.product.slug, name: match.product.name, quantity: queued.quantity, price: match.option.price };
        trackAddToCart(line);
        trackXAddToCart(line);
      }
    }
  }, [add]);

  const resetEligibility = useCallback(() => {
    updateCart({ ...getCartSnapshot(), eligible: false });
  }, []);

  const setQuantity = useCallback((sku: string, quantity: number) => {
    const current = getCartSnapshot();
    const next = { ...current.bag };
    if (quantity <= 0) delete next[sku];
    else next[sku] = Math.min(99, quantity);
    const increasing = quantity > (current.bag[sku] ?? 0);
    const commit = () => updateCart({ ...getCartSnapshot(), bag: next });
    if (!increasing) {
      commit();
      return;
    }
    void allow(snapshotLines({ ...current, bag: next })).then((ok) => {
      if (ok) commit();
    });
  }, [allow]);

  const remove = useCallback((sku: string) => {
    const next = { ...getCartSnapshot().bag };
    delete next[sku];
    updateCart({ ...getCartSnapshot(), bag: next });
  }, []);

  const setSubscriptionQuantity = useCallback((sku: string, cadence: Cadence, quantity: number) => {
    const current = getCartSnapshot();
    const kept = current.subs.filter((line) => !(line.sku === sku && line.cadence === cadence));
    const nextSubs = quantity <= 0 ? kept : [...kept, { sku, quantity: Math.min(99, quantity), cadence }];
    const previous = current.subs.find((line) => line.sku === sku && line.cadence === cadence)?.quantity ?? 0;
    const commit = () => updateCart({ ...getCartSnapshot(), subs: nextSubs });
    if (quantity <= previous) {
      commit();
      return;
    }
    void allow(snapshotLines({ ...current, subs: nextSubs })).then((ok) => {
      if (ok) commit();
    });
  }, [allow]);

  const removeSubscription = useCallback((sku: string, cadence: Cadence) => {
    updateCart({
      ...getCartSnapshot(),
      subs: getCartSnapshot().subs.filter((line) => !(line.sku === sku && line.cadence === cadence)),
    });
  }, []);

  const clear = useCallback(() => {
    updateCart({ ...getCartSnapshot(), bag: emptyBag, subs: emptySubs });
  }, []);

  const count = Object.values(bag).reduce((total, quantity) => total + quantity, 0) + subs.reduce((total, line) => total + line.quantity, 0);
  const pricedLines = [
    ...Object.entries(bag).map(([sku, quantity]) => {
      const match = getOption(sku);
      const price = stock.priceOf(sku, match?.option.price ?? null);
      return { sku, quantity, listPrice: price ?? 0 };
    }),
    ...subs.map((line) => {
      const code = getOption(line.sku)?.option.price ?? null;
      const price = stock.priceOf(line.sku, code);
      return { sku: line.sku, quantity: line.quantity, listPrice: price == null ? 0 : subscribeUnitPrice(price) };
    }),
  ];
  const b1g3 = applyB1g3(pricedLines);
  const subtotal = b1g3.paidMerchandise;
  const value = useMemo<CartContextValue>(
    () => ({
      bag,
      subscriptions: subs,
      count,
      subtotal,
      b1g3,
      eligible,
      cartOpen,
      setCartOpen,
      gateOpen,
      setGateOpen,
      requestAdd,
      requestSubscribe,
      setQuantity,
      setSubscriptionQuantity,
      remove,
      removeSubscription,
      clear,
      confirmEligibility,
      resetEligibility,
      stockNotice,
    }),
    [b1g3, bag, cartOpen, clear, confirmEligibility, count, eligible, gateOpen, remove, removeSubscription, requestAdd, requestSubscribe, resetEligibility, setQuantity, setSubscriptionQuantity, stockNotice, subs, subtotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}

export function useCartHydrated() {
  return useSyncExternalStore(subscribeCart, getCartHydrated, getCartHydratedServer);
}
