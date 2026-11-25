import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog-browser";
import { catalog } from "@/data/catalog";
import { optionCount } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Search the ResearchPX laboratory catalog by compound, blend, or supply. Compare vial sizes and pack prices. For laboratory research only.",
  alternates: { canonical: "/catalog/" },
};

export default function CatalogPage() {
  return (
    <div className="mx-auto w-full max-w-[1380px] px-4 py-8 md:px-10 md:py-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1a5c3a]">RESEARCHPX</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Compound catalog</h1>
      <p className="mt-3 max-w-2xl text-[#3e574c]">
        {catalog.length} entries, {optionCount()} vial options. Filter by category or search by name and component.
        Prices are catalog prices in US dollars.
      </p>
      <div className="mt-8">
        <CatalogBrowser />
      </div>
    </div>
  );
}
