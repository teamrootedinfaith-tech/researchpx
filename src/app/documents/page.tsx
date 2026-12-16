import type { Metadata } from "next";
import { CoaRequestForm } from "@/components/coa-request-form";
import { SectionHeader } from "@/components/section-header";
import { coaProductPeeks } from "@/lib/coa-public";

export const metadata: Metadata = {
  title: "Lab results",
  description: "Certificates of Analysis are available on request. ResearchPX shares the laboratory, printed purity, and report date here.",
  alternates: { canonical: "/documents/" },
  robots: { index: true, follow: true },
};

function showDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  const peeks = coaProductPeeks();

  return (
    <div className="bg-[#efeee9] text-[#0d0d0d]">
      <section className="px-5 py-8 md:px-10">
        <div className="mx-auto w-full max-w-[900px]">
          <SectionHeader as="h1" eyebrow="Lab results" title="Certificates on request." sub="A short look at reported results. The full certificate is sent directly." />
          <p className="mt-5 rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-5 text-sm leading-relaxed text-[#2c2f2d]">
            Certificates of Analysis are available on request. To meet our payment processor&apos;s requirements, we share full COAs directly rather than posting them publicly.
          </p>
        </div>
      </section>

      <section className="px-5 pb-8 md:px-10" aria-labelledby="results">
        <div className="mx-auto w-full max-w-[900px]">
          <h2 id="results" className="text-2xl font-extrabold tracking-tight">Results</h2>
          <ul className="mt-4 grid gap-3">
            {peeks.map((item) => (
              <li key={item.slug} className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4">
                <p className="font-extrabold">{item.name}</p>
                <dl className="mt-2 grid gap-1 text-sm text-[#2c2f2d] sm:grid-cols-3">
                  <div><dt className="text-[#55585a]">Laboratory</dt><dd>{item.lab}</dd></div>
                  <div><dt className="text-[#55585a]">Purity as printed</dt><dd>{item.purity ? `${item.purity}%` : "Not printed"}</dd></div>
                  <div><dt className="text-[#55585a]">Report date</dt><dd>{showDate(item.date)}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="request" className="px-5 pb-16 md:px-10">
        <div className="mx-auto w-full max-w-[640px] rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-5">
          <h2 className="text-2xl font-extrabold tracking-tight">Request a COA</h2>
          <p className="mt-2 text-sm text-[#55585a]">Tell us which product. We email the certificate to you.</p>
          <div className="mt-4">
            <CoaRequestForm products={peeks.map((item) => ({ slug: item.slug, name: item.name }))} initialProduct={product ?? ""} />
          </div>
        </div>
      </section>
    </div>
  );
}
