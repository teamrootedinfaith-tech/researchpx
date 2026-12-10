"use client";

import { ProductCard } from "@/components/product-card";
import { useCardSoldOut, useStock } from "@/components/stock-provider";
import { catalog, groups } from "@/data/catalog";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import { bestSellers, filterCatalog, isListed, sortCatalog, type SortKey } from "@/lib/catalog";
import type { Product } from "@/data/catalog";
import { useMemo, useSyncExternalStore } from "react";

const sorts: Array<{ id: SortKey; label: string }> = [
  { id: "featured", label: "Featured" },
  { id: "name", label: "Name" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
];

function isGroup(value: string | null): value is (typeof groups)[number] {
  return value !== null && groups.includes(value as (typeof groups)[number]);
}

function isSort(value: string | null): value is SortKey {
  return value !== null && sorts.some((item) => item.id === value);
}

export function CatalogBrowser() {
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  const params = new URLSearchParams(search);
  const query = params.get("q") ?? "";
  const group = isGroup(params.get("group")) ? params.get("group")! : "All";
  const sortParam = params.get("sort");
  const sort: SortKey = isSort(sortParam) ? sortParam : "featured";

  function setQuery(value: string) {
    replaceSearch((next) => {
      if (value) next.set("q", value);
      else next.delete("q");
    });
  }

  function setGroup(value: string) {
    replaceSearch((next) => {
      if (value === "All") next.delete("group");
      else next.set("group", value);
    });
  }

  function setSort(value: SortKey) {
    replaceSearch((next) => {
      if (value === "featured") next.delete("sort");
      else next.set("sort", value);
    });
  }

  const results = useMemo(() => sortCatalog(filterCatalog(query, group), sort), [group, query, sort]);
  const counts = useMemo(() => {
    return {
      All: catalog.filter(isListed).length,
      Compounds: catalog.filter((item) => isListed(item) && item.group === "Compounds").length,
      Blends: catalog.filter((item) => isListed(item) && item.group === "Blends").length,
      Supplies: catalog.filter((item) => isListed(item) && item.group === "Supplies").length,
    };
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-2">
          <label htmlFor="catalog-search" className="text-sm font-medium">
            Search
          </label>
          <input
            id="catalog-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, component, or size"
            className="h-12 w-full rounded-lg border bg-white px-3"
            type="search"
          />
        </div>
        <label className="grid gap-2 text-sm font-medium">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="h-12 rounded-lg border bg-white px-3 font-normal"
          >
            {sorts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {groups.map((item) => {
          const selected = group === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => setGroup(item)}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-base font-semibold ${
                selected ? "border-2 border-[#214e3c] bg-[#e8f0e5] text-[#14342f]" : "border-[#cad3ca] bg-white"
              }`}
            >
              {item}
              <span className="ml-2 tabular-nums opacity-80">{counts[item]}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">
        {results.length === catalog.filter(isListed).length
          ? `${results.length} catalog entries`
          : `${results.length} of ${catalog.filter(isListed).length} catalog entries`}
      </p>

      {results.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-white px-6 py-12 text-center">
          <p className="text-lg">No catalog entries match that search.</p>
          <button
            type="button"
            className="mt-4 underline underline-offset-4"
            onClick={() => {
              setQuery("");
              setGroup("All");
            }}
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-[14px] lg:grid-cols-3">
          {results.map((product, index) => (
            <CatalogCard
              key={product.slug}
              product={product}
              sku={sort === "featured" ? bestSellers.find((item) => item.slug === product.slug)?.sku : undefined}
              priority={index < 3}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CatalogCard({ product, sku, priority }: { product: Product; sku?: string; priority: boolean }) {
  const soldOut = useCardSoldOut(product, sku);
  const stock = useStock();
  const priced = product.options.find((option) => option.price != null && (!sku || option.sku === sku)) ?? product.options.find((option) => option.price != null);
  return <ProductCard product={product} sku={sku} priority={priority} soldOut={soldOut} compareCents={priced ? stock.compareAt(priced.sku) : null} />;
}
