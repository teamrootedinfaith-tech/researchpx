"use client";

import { getOption } from "@/lib/catalog";
import { canSubscribe, isCadence, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { trackAddToCart } from "@/lib/tiktok";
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
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { bag, subs, eligible } = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const [cartOpen, setCartOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const pending = useRef<PendingAdd | null>(null);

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
      add(sku, safeQuantity);
      setCartOpen(true);
      const match = getOption(sku);
      if (match) {
        trackAddToCart({ slug: match.product.slug, name: match.product.name, quantity: safeQuantity, price: match.option.price });
      }
    },
    [add],
  );

  const requestSubscribe = useCallback((sku: string, cadence: Cadence) => {
    if (!canSubscribe(sku)) return;
    const current = getCartSnapshot().subs;
    const existing = current.find((line) => line.sku === sku && line.cadence === cadence);
    const subs = existing
      ? current.map((line) => (line.sku === sku && line.cadence === cadence ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line))
      : [...current, { sku, quantity: 1, cadence }];
    updateCart({ ...getCartSnapshot(), subs });
    setCartOpen(true);
    const match = getOption(sku);
    if (match && match.option.price != null) {
      trackAddToCart({
        slug: match.product.slug,
        name: match.product.name,
        quantity: 1,
        price: subscribeUnitPrice(match.option.price),
      });
    }
  }, []);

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
        trackAddToCart({ slug: match.product.slug, name: match.product.name, quantity: queued.quantity, price: match.option.price });
      }
    }
  }, [add]);

  const resetEligibility = useCallback(() => {
    updateCart({ ...getCartSnapshot(), eligible: false });
  }, []);

  const setQuantity = useCallback((sku: string, quantity: number) => {
    const next = { ...getCartSnapshot().bag };
    if (quantity <= 0) delete next[sku];
    else next[sku] = Math.min(99, quantity);
    updateCart({ ...getCartSnapshot(), bag: next });
  }, []);

  const remove = useCallback((sku: string) => {
    const next = { ...getCartSnapshot().bag };
    delete next[sku];
    updateCart({ ...getCartSnapshot(), bag: next });
  }, []);

  const setSubscriptionQuantity = useCallback((sku: string, cadence: Cadence, quantity: number) => {
    const current = getCartSnapshot().subs.filter((line) => !(line.sku === sku && line.cadence === cadence));
    const subs = quantity <= 0 ? current : [...current, { sku, quantity: Math.min(99, quantity), cadence }];
    updateCart({ ...getCartSnapshot(), subs });
  }, []);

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
  const subtotal = subtotalFromBag(bag) + subs.reduce((total, line) => {
    const price = getOption(line.sku)?.option.price;
    return total + (price == null ? 0 : subscribeUnitPrice(price) * line.quantity);
  }, 0);
  const value = useMemo<CartContextValue>(
    () => ({
      bag,
      subscriptions: subs,
      count,
      subtotal,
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
    }),
    [bag, cartOpen, clear, confirmEligibility, count, eligible, gateOpen, remove, removeSubscription, requestAdd, requestSubscribe, resetEligibility, setQuantity, setSubscriptionQuantity, subs, subtotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function subtotalFromBag(bag: Bag) {
  return Object.entries(bag).reduce((total, [sku, quantity]) => {
    const match = getOption(sku);
    return total + (match && match.option.price != null ? match.option.price * quantity : 0);
  }, 0);
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}

export function useCartHydrated() {
  return useSyncExternalStore(subscribeCart, getCartHydrated, getCartHydratedServer);
}
