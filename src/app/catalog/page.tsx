import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog-browser";
import { CtaBand } from "@/components/cta-band";
import { SectionHeader } from "@/components/section-header";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Search the ResearchPX laboratory catalog by compound, blend, or supply. Compare vial sizes and pack prices. For laboratory research only.",
  alternates: { canonical: "/catalog/" },
};

export default function CatalogPage() {
  return (
    <div>
      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[1380px]">
          <SectionHeader as="h1" eyebrow="The catalog" title="Find the vial you need." sub="Search by name or size. For laboratory research only." />
        </div>
      </section>
      <section className="bg-white px-6 py-6">
        <div className="mx-auto w-full max-w-[1380px]">
          <CatalogBrowser />
        </div>
      </section>
      <CtaBand tone="sage" title="Need the certificate too?" sub="Every peptide is independently 3rd-party tested, with COAs available." href="/lab-results/" label="View lab results" />
    </div>
  );
}
