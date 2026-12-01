"use client";

import { applyPromo } from "@/lib/commerce";
import { moneyExact } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useSyncExternalStore } from "react";

const KEY = "researchpx.promo";
let promoCode = "";
let hydrated = false;
const listeners = new Set<() => void>();

function ensurePromo() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const saved = localStorage.getItem(KEY) ?? "";
  const result = applyPromo(0, saved);
  promoCode = result.ok ? result.code : "";
}

function subscribePromo(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function promoSnapshot() {
  ensurePromo();
  return promoCode;
}

function promoServerSnapshot() {
  return "";
}

export function setStoredPromo(next: string) {
  promoCode = next;
  if (typeof window !== "undefined") {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  }
  listeners.forEach((listener) => listener());
}

export function usePromoCode() {
  const code = useSyncExternalStore(subscribePromo, promoSnapshot, promoServerSnapshot);
  return { promoCode: code, setPromoCode: setStoredPromo };
}

export function PromoApply() {
  const { setPromoCode } = usePromoCode();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="mt-3 grid gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        const result = applyPromo(0, input);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setError("");
        setPromoCode(result.code);
        setInput(result.code);
      }}
    >
      <div className="flex gap-2">
        <Input aria-label="Promo code" placeholder="Promo code" value={input} onChange={(event) => setInput(event.target.value)} className="h-11" />
        <Button type="submit" variant="outline" className="h-11">
          Apply
        </Button>
      </div>
      {error ? <p className="text-xs text-[#4d6558]">{error}</p> : null}
    </form>
  );
}

export function PromoTotals({ subtotal }: { subtotal: number }) {
  const { promoCode } = usePromoCode();
  const result = applyPromo(subtotal, promoCode);
  if (!result.ok || result.discount <= 0) return null;
  return (
    <>
      <p className="mt-1 flex items-baseline justify-between text-sm">
        <span>Promo {result.code}</span>
        <span className="tabular-nums">−{moneyExact(result.discount)}</span>
      </p>
      <p className="mt-1 flex items-baseline justify-between text-base font-semibold">
        <span>Total</span>
        <span className="tabular-nums">{moneyExact(result.total)}</span>
      </p>
    </>
  );
}
