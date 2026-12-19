"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/data/catalog";
import { vialCount } from "@/lib/catalog";
import { dollarOverrides } from "@/lib/price";
import { liveListPrice } from "@/lib/live-price";
import { isOutOfStock, stockIssue, unitsFor, type StockLine } from "@/lib/stock";
import { isStocked } from "@/lib/stocked";

type StockValue = {
  ready: boolean;
  counts: Record<string, number>;
  compareAt: (sku: string) => number | null;
  prices: Record<string, number>;
  compareMap: Record<string, number>;
  priceOf: (sku: string, codePrice: number | null) => number | null;
  dollars: Record<string, number>;
  outOfStock: (sku: string) => boolean;
  issue: (lines: StockLine[]) => string | null;
};

const StockContext = createContext<StockValue | null>(null);

export function StockProvider({
  children,
  initialPrices = {},
  initialCompare = {},
}: {
  children: React.ReactNode;
  initialPrices?: Record<string, number>;
  initialCompare?: Record<string, number>;
}) {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [compare, setCompare] = useState<Record<string, number>>(initialCompare);
  const [prices, setPrices] = useState<Record<string, number>>(initialPrices);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stock/")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { counts?: Record<string, number>; compareAt?: Record<string, number>; prices?: Record<string, number> } | null) => {
        if (cancelled || !body?.counts) return;
        setCounts(body.counts);
        setCompare(body.compareAt ?? {});
        setPrices(body.prices ?? {});
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<StockValue>(() => {
    const ready = counts != null;
    const known = counts ?? {};
    return {
      ready,
      counts: known,
      compareAt: (sku) => compare[sku] ?? compare[unitsFor(sku, 1).stockSku] ?? null,
      prices,
      compareMap: compare,
      priceOf: (sku, codePrice) => liveListPrice(sku, codePrice, dollarOverrides(prices)),
      dollars: dollarOverrides(prices),
      outOfStock: (sku) => ready && isOutOfStock(known[unitsFor(sku, 1).stockSku]),
      issue: (lines) => (ready ? stockIssue(lines, known) : null),
    };
  }, [counts, compare, prices]);

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>;
}

export function useStock() {
  const value = useContext(StockContext);
  if (!value) throw new Error("useStock must be used within StockProvider");
  return value;
}

/** True once stock is loaded and the card's vial (or every priced size) cannot be bought. */
export function useCardSoldOut(product: Product, sku?: string) {
  const stock = useStock();
  if (!isStocked(product.slug)) return true;
  if (!stock.ready) return false;
  if (sku) return stock.outOfStock(sku);
  const singles = product.options.filter((option) => option.price != null && vialCount(option.pack) === 1);
  return singles.length > 0 && singles.every((option) => stock.outOfStock(option.sku));
}
