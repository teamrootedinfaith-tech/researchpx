"use client";

import { applyPromo } from "@/lib/commerce";
import { moneyExact } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useSyncExternalStore } from "react";

const KEY = "researchpx.promo";
const RATE_KEY = "researchpx.promoRate";
let promoCode = "";
let promoRate: number | null = null;
let hydrated = false;
const listeners = new Set<() => void>();

function ensurePromo() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const saved = localStorage.getItem(KEY) ?? "";
  const result = applyPromo(0, saved);
  if (result.ok && result.code) {
    promoCode = result.code;
    promoRate = null;
    return;
  }
  const rate = Number(localStorage.getItem(RATE_KEY));
  if (saved && Number.isFinite(rate) && rate > 0 && rate < 1) {
    promoCode = saved.trim().toUpperCase();
    promoRate = rate;
    return;
  }
  promoCode = "";
  promoRate = null;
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

export function setStoredPromo(next: string, rate: number | null = null) {
  promoCode = next;
  promoRate = rate;
  if (typeof window !== "undefined") {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
    if (rate != null) localStorage.setItem(RATE_KEY, String(rate));
    else localStorage.removeItem(RATE_KEY);
  }
  listeners.forEach((listener) => listener());
}

function rateSnapshot() {
  ensurePromo();
  return promoRate;
}

export async function acceptPromo(input: string) {
  const local = applyPromo(0, input);
  if (local.ok && local.code) {
    setStoredPromo(local.code, null);
    return { ok: true as const, code: local.code };
  }
  if (!input.trim()) return { ok: false as const, error: "Enter a code." };
  const response = await fetch(`/api/promo/?code=${encodeURIComponent(input.trim())}`);
  const body = (await response.json().catch(() => null)) as { ok?: boolean; code?: string; rate?: number; error?: string } | null;
  if (!response.ok || !body?.ok || !body.code || body.rate == null) {
    return { ok: false as const, error: body?.error || "That promo code is not valid." };
  }
  setStoredPromo(body.code, body.rate);
  return { ok: true as const, code: body.code };
}

export function usePromoCode() {
  const code = useSyncExternalStore(subscribePromo, promoSnapshot, promoServerSnapshot);
  const rate = useSyncExternalStore(subscribePromo, rateSnapshot, () => null);
  return { promoCode: code, promoRate: rate, setPromoCode: setStoredPromo };
}

export function PromoApply() {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="mt-3 grid gap-1"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await acceptPromo(input);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setError("");
        setInput(result.code);
      }}
    >
      <div className="flex gap-2">
        <Input aria-label="Promo code" placeholder="Promo code" value={input} onChange={(event) => setInput(event.target.value)} className="h-11" />
        <Button type="submit" variant="outline" className="h-11 min-w-16 shrink-0 px-4 text-base">
          Apply
        </Button>
      </div>
      {error ? <p className="text-xs text-[#4d6558]">{error}</p> : null}
    </form>
  );
}

export function PromoTotals({ subtotal }: { subtotal: number }) {
  const { promoCode, promoRate } = usePromoCode();
  const result = applyPromo(subtotal, promoCode, promoRate != null ? { [promoCode]: promoRate } : undefined);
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
