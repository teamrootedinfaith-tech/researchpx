"use client";

import { getOption } from "@/lib/catalog";
import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from "react";

const BAG_KEY = "researchpx.bag";
const ELIGIBLE_KEY = "researchpx.eligible";

type Bag = Record<string, number>;
type PendingAdd = { sku: string; quantity: number };
type CartSnapshot = { bag: Bag; eligible: boolean };

const emptyBag: Bag = {};
const serverCart: CartSnapshot = { bag: emptyBag, eligible: false };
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

function emitCart() {
  cartListeners.forEach((listener) => listener());
}

function ensureCart() {
  if (cartHydrated || typeof window === "undefined") return;
  cartHydrated = true;
  const bag = readBag();
  cartSnapshot = {
    bag: Object.keys(bag).length ? bag : emptyBag,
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

function updateCart(next: CartSnapshot) {
  cartSnapshot = next;
  localStorage.setItem(BAG_KEY, JSON.stringify(next.bag));
  if (next.eligible) localStorage.setItem(ELIGIBLE_KEY, "yes");
  else localStorage.removeItem(ELIGIBLE_KEY);
  emitCart();
}

type CartContextValue = {
  bag: Bag;
  count: number;
  subtotal: number;
  eligible: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  gateOpen: boolean;
  setGateOpen: (open: boolean) => void;
  requestAdd: (sku: string, quantity?: number) => void;
  setQuantity: (sku: string, quantity: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  confirmEligibility: () => void;
  resetEligibility: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { bag, eligible } = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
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
      if (getCartSnapshot().eligible) {
        add(sku, safeQuantity);
        setCartOpen(true);
        return;
      }
      pending.current = { sku, quantity: safeQuantity };
      setGateOpen(true);
    },
    [add],
  );

  const confirmEligibility = useCallback(() => {
    updateCart({ ...getCartSnapshot(), eligible: true });
    setGateOpen(false);
    if (pending.current) {
      add(pending.current.sku, pending.current.quantity);
      pending.current = null;
      setCartOpen(true);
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

  const clear = useCallback(() => {
    updateCart({ ...getCartSnapshot(), bag: emptyBag });
  }, []);

  const count = Object.values(bag).reduce((total, quantity) => total + quantity, 0);
  const subtotal = subtotalFromBag(bag);
  const value = useMemo<CartContextValue>(
    () => ({
      bag,
      count,
      subtotal,
      eligible,
      cartOpen,
      setCartOpen,
      gateOpen,
      setGateOpen,
      requestAdd,
      setQuantity,
      remove,
      clear,
      confirmEligibility,
      resetEligibility,
    }),
    [bag, cartOpen, clear, confirmEligibility, count, eligible, gateOpen, remove, requestAdd, resetEligibility, setQuantity, subtotal],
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
