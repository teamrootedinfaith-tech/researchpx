"use client";

import { useCart } from "@/components/cart-provider";
import { ProductCard } from "@/components/product-card";
import { ProductDossier } from "@/components/product-dossier";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import { certificatesForSku } from "@/data/certificates";
import { BottleImage } from "@/components/bottle-image";
import { moneyExact, relatedProducts, vialCount } from "@/lib/catalog";
import { baseSku, sellableOptions } from "@/lib/packs";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

export function ProductView({ product }: { product: Product }) {
  const { requestAdd } = useCart();
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  const requested = new URLSearchParams(search).get("sku");
  const options = sellableOptions(product);
  const option = options.find((item) => item.sku === requested) ?? options[0];
  const sizes = [...new Set(options.map((item) => item.size))];
  const tiers = options.filter((item) => item.size === option.size && item.price != null);
  const [quantity, setQuantity] = useState(1);
  const [closeup, setCloseup] = useState(false);
  const count = vialCount(option.pack);
  const lotReports = certificatesForSku(option.sku).length
    ? certificatesForSku(option.sku)
    : certificatesForSku(baseSku(option.sku));
  const comingSoon = option.image.endsWith("/image-coming-soon.webp");
  const related = relatedProducts(product);
  const diluent = product.group === "Supplies" ? undefined : catalog.find((item) => item.slug === "bacteriostatic-water");

  function choose(nextSku: string) {
    setQuantity(1);
    setCloseup(false);
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  return (
    <article className="mx-auto w-full max-w-[1260px] px-4 pb-28 md:px-10 md:pb-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-5 text-sm text-muted-foreground">
        <Link href="/catalog/" className="underline underline-offset-4">
          Catalog
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.group}</span>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <div
            className="relative isolate grid aspect-square place-items-center overflow-hidden rounded-[1.4rem] border bg-white"
          >
            <BottleImage
              src={option.image}
              alt={
                comingSoon
                  ? `${product.name}, ${option.size}. Bottle photograph coming soon.`
                  : `${product.name}, ${option.size}, ${option.pack}`
              }
              sizes="(max-width: 768px) 340px, 520px"
              priority
              className={`relative z-10 w-[86%] object-contain ${closeup && !comingSoon ? "scale-[1.55]" : ""}`}
            />
          </div>
          {!comingSoon && (
          <div className="mt-3 flex justify-center gap-2" role="group" aria-label="Product gallery">
            <button
              type="button"
              aria-pressed={!closeup}
              onClick={() => setCloseup(false)}
              className={`rounded-full px-4 py-1.5 text-sm ${!closeup ? "bg-neutral-100 ring-1 ring-neutral-300" : ""}`}
            >
              Vial view
            </button>
            <button
              type="button"
              aria-pressed={closeup}
              onClick={() => setCloseup(true)}
              className={`rounded-full px-4 py-1.5 text-sm ${closeup ? "bg-neutral-100 ring-1 ring-neutral-300" : ""}`}
            >
              Label detail
            </button>
          </div>
          )}
          <p className="mt-3 text-center text-sm text-muted-foreground">
            {comingSoon
              ? "A bottle photograph is not on file for this size."
              : "Photograph of the ResearchPX vial. A lot number or “COA verified” printed on the label is not the report."}{" "}
            {lotReports.length
              ? "The PDF on the Documents tab is the laboratory certificate. Match its lot number to the vial."
              : "No certificate is on file for this size."}
          </p>
        </div>

        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-xs tracking-[0.16em] text-[#1a5c3a] uppercase">{product.group}</p>
          <p className="mt-2 font-mono text-sm text-[#4d705b]">{product.kind}</p>
          <h1 className="mt-2 text-4xl tracking-[-0.05em] text-balance sm:text-6xl">{product.name}</h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {option.price == null ? (
              <span className="text-2xl font-semibold">Price to be confirmed</span>
            ) : (
              <>
                <span className="text-4xl font-semibold tabular-nums">{moneyExact(option.price)}</span>
                <span className="text-[#4d6558]">
                  {count > 1 ? `${moneyExact(option.price / count)} per vial` : "per vial"}
                </span>
              </>
            )}
          </p>
          <p className="mt-4 max-w-xl leading-relaxed">{product.overview}</p>

          <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
            {[
              ["Research use", "Laboratory only"],
              ["COA", lotReports.length ? "On file for this size" : "Not on file for this size"],
              ["Purchasers", "Adults, 18+"],
              ["Pack", option.pack],
            ].map(([label, value]) => (
              <li key={label} className="rounded-xl border bg-white px-3 py-2">
                <p className="text-[0.68rem] tracking-[0.14em] text-[#1a5c3a] uppercase">{label}</p>
                <p className="mt-1 font-medium">{value}</p>
              </li>
            ))}
          </ul>

          {sizes.length > 1 && (
            <fieldset className="mt-6 border-t pt-4">
              <legend className="text-sm font-medium">Vial size</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const match = options.find((item) => item.size === size && vialCount(item.pack) === 1) ?? options.find((item) => item.size === size);
                  const current = option.size === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={current}
                      onClick={() => match && choose(match.sku)}
                      className={`rounded-full border px-4 py-2 text-sm ${current ? "border-[#14342f] bg-[#14342f] text-white" : "bg-white"}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {tiers.length > 0 && (
            <fieldset className="mt-4">
              <legend className="text-sm font-medium">Pack</legend>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {tiers.map((item) => {
                  const current = item.sku === option.sku;
                  const vials = vialCount(item.pack);
                  const single = tiers.find((entry) => vialCount(entry.pack) === 1);
                  const compare = single?.price != null ? single.price * vials : null;
                  const saved = compare != null && item.price != null ? compare - item.price : 0;
                  return (
                    <button
                      key={item.sku}
                      type="button"
                      aria-pressed={current}
                      onClick={() => choose(item.sku)}
                      className={`grid rounded-2xl border px-3 py-3 text-left ${
                        current ? "border-[#14342f] bg-[#e7f0e4] ring-1 ring-[#14342f]" : "bg-white"
                      }`}
                    >
                      <span className="font-semibold">{item.pack}</span>
                      <span className="mt-1 text-sm tabular-nums">
                        {moneyExact(item.price ?? 0)}
                        {vials > 1 ? <span className="text-[#4d6558]"> · {moneyExact((item.price ?? 0) / vials)}/vial</span> : null}
                      </span>
                      {saved > 0.009 && compare != null ? (
                        <span className="mt-1 text-xs text-[#1a5c3a]">
                          <span className="text-[#4d6558] line-through">{moneyExact(compare)}</span>
                          {` · Save ${moneyExact(saved)}`}
                        </span>
                      ) : (
                        <span className="mt-1 text-xs text-[#4d6558]">Single vial price</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-5 flex gap-2">
            {option.price == null ? (
              <Button
                className="h-12 flex-1 px-4 text-base"
                nativeButton={false}
                render={
                  <Link
                    href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(
                      `${product.name} · ${option.size} · ${option.pack}`,
                    )}#inquiry`}
                  />
                }
              >
                Ask about price
              </Button>
            ) : (
              <>
                <div className="flex items-center rounded-xl border bg-white">
                  <button
                    type="button"
                    className="px-3 py-3 text-lg disabled:opacity-35"
                    aria-label="Decrease quantity"
                    disabled={quantity === 1}
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  >
                    −
                  </button>
                  <output className="min-w-6 text-center tabular-nums" aria-live="polite">
                    {quantity}
                  </output>
                  <button
                    type="button"
                    className="px-3 py-3 text-lg disabled:opacity-35"
                    aria-label="Increase quantity"
                    disabled={quantity === 99}
                    onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  >
                    +
                  </button>
                </div>
                <Button type="button" className="h-12 flex-1 px-4 text-base" onClick={() => requestAdd(option.sku, quantity)}>
                  Add to bag · {moneyExact(quantity * option.price)}
                </Button>
              </>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            For laboratory research only. Not for human or veterinary use, diagnosis, treatment, or personal consumption.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/shipping/" className="underline underline-offset-4">
              Shipping and returns
            </Link>
            <span className="text-muted-foreground"> — rates and the return window are not published. Tracking uses the carrier on a confirmation.</span>
          </p>
          <Link
            href={`/help/?topic=${encodeURIComponent("Lot documentation")}&ref=${encodeURIComponent(
              `${product.name} · ${option.size} · ${option.pack}`,
            )}#inquiry`}
            className="mt-4 flex items-center justify-between gap-3 border-t py-4 text-sm"
          >
            <span className="font-medium">Lot documentation</span>
            <span className="underline underline-offset-4">Prepare a COA request</span>
          </Link>
        </div>
      </div>

      <ProductDossier product={product} option={option} />

      {diluent && (
        <aside className="mt-10 grid items-center gap-4 rounded-2xl border bg-white p-5 sm:grid-cols-[auto_1fr_auto]">
          <img src={diluent.options[0].image} alt="" width={900} height={900} className="size-20 object-contain" />
          <div>
            <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Also in the catalog</p>
            <h2 className="mt-1 text-2xl">{diluent.name}</h2>
            <p className="mt-1 text-sm text-[#4d6558]">
              A separate laboratory diluent. It is not a reconstitution volume for {product.name}.
            </p>
          </div>
          <Link href={`/products/${diluent.slug}/`} className="underline underline-offset-4">
            View diluent
          </Link>
        </aside>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-3xl tracking-tight">More in {product.group.toLowerCase()}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(16,40,32,0.08)] md:hidden">
        <div className="mx-auto flex max-w-[1260px] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-[#4d6558]">
              {option.size} · {option.pack}
            </p>
            <p className="font-semibold tabular-nums">{option.price == null ? "Price to be confirmed" : moneyExact(option.price)}</p>
          </div>
          {option.price == null ? (
            <Button
              className="h-11 flex-1"
              nativeButton={false}
              render={
                <Link
                  href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(
                    `${product.name} · ${option.size}`,
                  )}#inquiry`}
                />
              }
            >
              Ask about price
            </Button>
          ) : (
            <Button type="button" className="h-12 flex-1" onClick={() => requestAdd(option.sku, quantity)}>
              Add to bag
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
