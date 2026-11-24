"use client";

import { useCart } from "@/components/cart-provider";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import {
  componentNote,
  composition,
  materialForm,
  money,
  relatedProducts,
  vialCount,
} from "@/lib/catalog";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

export function ProductView({ product }: { product: Product }) {
  const { requestAdd } = useCart();
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  const requested = new URLSearchParams(search).get("sku");
  const option = product.options.find((item) => item.sku === requested) ?? product.options[0];
  const [quantity, setQuantity] = useState(1);
  const [closeup, setCloseup] = useState(false);
  const count = vialCount(option.pack);
  const rows = composition(product, option);
  const related = relatedProducts(product);

  function choose(nextSku: string) {
    setQuantity(1);
    setCloseup(false);
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  return (
    <article className="mx-auto w-full max-w-[1260px] px-5 pb-24 md:px-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-5 text-sm text-muted-foreground">
        <Link href="/catalog/" className="underline underline-offset-4">
          Catalog
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <div
            className={`relative isolate grid aspect-[1.15] place-items-center overflow-hidden rounded-2xl ${
              closeup ? "bg-[#eaf0ed]" : "bg-[#14382c]"
            }`}
          >
            {!closeup && (
              <img src="/studio.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[center_68%]" />
            )}
            <img
              src={option.image}
              alt={`${product.name}, ${option.size}, ${option.pack}`}
              width={900}
              height={900}
              className={`relative z-10 w-[78%] object-contain drop-shadow-[5px_10px_12px_rgba(5,16,13,0.45)] transition-transform ${
                closeup ? "scale-[1.65] drop-shadow-none" : "mb-[8%]"
              }`}
            />
          </div>
          <div className="mt-3 flex justify-center gap-2" role="group" aria-label="Product gallery">
            <button
              type="button"
              aria-pressed={!closeup}
              onClick={() => setCloseup(false)}
              className={`rounded-full px-4 py-1.5 text-sm ${!closeup ? "bg-[#e8eee9] ring-1 ring-[#cedad1]" : ""}`}
            >
              Vial view
            </button>
            <button
              type="button"
              aria-pressed={closeup}
              onClick={() => setCloseup(true)}
              className={`rounded-full px-4 py-1.5 text-sm ${closeup ? "bg-[#e8eee9] ring-1 ring-[#cedad1]" : ""}`}
            >
              Label detail
            </button>
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Illustration. Label artwork is not a certificate of analysis. Actual packaging may differ.
          </p>
        </div>

        <div>
          <p className="font-mono text-sm tracking-wide text-[#4d705b]">{product.kind}</p>
          <h1 className="mt-2 text-5xl tracking-[-0.05em] text-balance sm:text-6xl">{product.name}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">{money(option.price)}</span>
            <span className="text-muted-foreground">
              {count > 1 ? `${money(option.price / count)} per vial` : "per vial"}
            </span>
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{product.overview}</p>

          <fieldset className="mt-6 border-t pt-4">
            <legend className="text-sm font-medium">Vial size and pack</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.options.map((item) => {
                const current = item.sku === option.sku;
                return (
                  <button
                    key={item.sku}
                    type="button"
                    aria-pressed={current}
                    onClick={() => choose(item.sku)}
                    className={`grid min-w-32 rounded-lg border bg-white px-3 py-2 text-left ${
                      current ? "border-[#286144] bg-[#eff5ef] ring-1 ring-[#286144]" : ""
                    }`}
                  >
                    <span className="font-semibold">{item.size}</span>
                    <span className="text-sm text-muted-foreground">
                      {item.pack} · {money(item.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 flex gap-2">
            <div className="flex items-center rounded-lg border bg-white">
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
              Add to bag · {money(quantity * option.price)}
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            For laboratory research only. Not for human or veterinary use, diagnosis, treatment, or personal consumption.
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

      <section className="mt-14 border-t-2 border-[#18382a] pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl tracking-tight">Product details</h2>
          <p className="font-mono text-sm text-[#577560]">{product.kind}</p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl bg-[#f2f5f1] p-5">
            <h3 className="text-xl">Composition</h3>
            <table className="mt-3 w-full text-left">
              <thead>
                <tr className="text-sm text-[#526559]">
                  <th className="py-2 font-medium">Named component</th>
                  <th className="py-2 text-right font-medium">Per vial</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, amount]) => (
                  <tr key={name} className="border-t">
                    <td className="py-2">{name}</td>
                    <td className="py-2 text-right">{amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(product.name === "GLOW" || product.name === "KLOW") && (
              <p className="mt-3 text-sm text-muted-foreground">
                {option.size} total per vial. Individual component weights are unpublished.
              </p>
            )}
          </section>
          <section className="rounded-xl bg-[#f2f5f1] p-5">
            <h3 className="text-xl">Specifications</h3>
            <dl className="mt-3">
              {[
                ["Form", materialForm(product)],
                ["Pack", option.pack],
                ["Labeled size", option.size],
                ["Intended use", "Laboratory research"],
                ["Published lot report", "Not on file"],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[1fr_auto] gap-4 border-t py-2">
                  <dt className="text-[#526559]">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="mt-4 rounded-xl border border-dashed bg-white p-5">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#3d7a58] uppercase">Placeholder</p>
          <h3 className="mt-2 text-xl">Certificate of analysis</h3>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            No lot report is published for {product.name}. When a certificate is on file, this panel will name the
            compound, lot or batch number, issuing laboratory, report date, and tests listed. Purity is not shown here
            because ResearchPX has not published a lot-specific result.
          </p>
        </aside>

        {product.group === "Blends" && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {product.components.map((component) => {
              const note = componentNote(component);
              return (
                <article key={component} className="border-t pt-4">
                  <h3 className="text-lg">{note.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{note.summary}</p>
                  {note.related && (
                    <Link href={`/products/${note.related.slug}/`} className="mt-2 inline-block text-sm underline underline-offset-4">
                      View {note.related.name}
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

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
    </article>
  );
}
