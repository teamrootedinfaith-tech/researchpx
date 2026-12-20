import type { Metadata } from "next";
import Link from "next/link";
import { catalog } from "@/data/catalog";
import { certificates } from "@/data/certificates";
import { baseSku } from "@/lib/packs";

export const metadata: Metadata = {
  title: "Lab results",
  description: "Posted certificates of analysis with laboratory, lot, report date, and printed purity.",
  alternates: { canonical: "/lab-results/" },
};

function showDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

function matches(skus: string[], sku: string) {
  return skus.includes(sku) || skus.includes(baseSku(sku));
}

export default function LabResultsPage() {
  const rows = catalog.flatMap((product) => {
    if (product.slug === "px-h20") return [];
    const skus = product.options.map((option) => option.sku);
    const reports = certificates
      .filter((item) => skus.some((sku) => matches(item.skus, sku)))
      .sort((a, b) => b.date.localeCompare(a.date));
    const latest = reports[0];
    if (!latest) return [];
    return [{ product, latest, reports }];
  });

  return (
    <div className="bg-white text-[#0e1712]">
      <section className="border-b border-[#e6e1d8] px-5 py-10 md:px-10">
        <div className="mx-auto w-full max-w-[980px]">
          <p className="text-xs font-bold tracking-[0.14em] text-[#087a43] uppercase">Lab results</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Certificates of analysis</h1>
          <p className="mt-3 max-w-[640px] text-[#56655c]">
            Each tested compound has a posted PDF. Open or download the certificate and match the lot to the vial. PX H20 is a laboratory diluent and has no certificate.
          </p>
        </div>
      </section>

      <section className="px-5 py-8 md:px-10">
        <div className="mx-auto grid w-full max-w-[980px] gap-4">
          {rows.map(({ product, latest, reports }) => {
            const file = `/coas/${product.slug}.pdf`;
            const lotNote = product.slug === "px-3-rt" || product.slug === "px-2-tz" ? "30 mg lot" : null;
            return (
              <article key={product.slug} className="rounded-2xl border border-[#e6e1d8] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold">
                      <Link href={`/products/${product.slug}/`} className="hover:text-[#087a43]">{product.name}</Link>
                    </h2>
                    {lotNote ? <p className="mt-1 text-sm font-semibold text-[#087a43]">{lotNote}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a className="inline-flex h-10 items-center rounded-[10px] bg-[#087a43] px-4 text-sm font-bold text-white" href={file} target="_blank" rel="noreferrer">View COA</a>
                    <a className="inline-flex h-10 items-center rounded-[10px] border border-[#087a43] px-4 text-sm font-bold text-[#087a43]" href={file} download>Download PDF</a>
                  </div>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                  <div><dt className="text-[#56655c]">Laboratory</dt><dd className="font-semibold">{latest.lab}</dd></div>
                  <div><dt className="text-[#56655c]">Lot / sample code</dt><dd className="font-semibold">{latest.lot}</dd></div>
                  <div><dt className="text-[#56655c]">Report date</dt><dd className="font-semibold">{showDate(latest.date)}</dd></div>
                  <div><dt className="text-[#56655c]">Measured purity</dt><dd className="font-semibold">{latest.purity ? `${latest.purity}%` : "Not printed"}</dd></div>
                </dl>
                {reports.length > 1 ? (
                  <ul className="mt-4 grid gap-2 border-t border-[#e6e1d8] pt-3 text-sm">
                    {reports.map((report) => (
                      <li key={report.id} className="flex flex-wrap items-center justify-between gap-2">
                        <span>Lot {report.lot} · {showDate(report.date)} · {report.purity ? `${report.purity}%` : "Purity not printed"}</span>
                        <span className="flex gap-3">
                          <a className="font-semibold text-[#087a43]" href={report.file} target="_blank" rel="noreferrer">View COA</a>
                          <a className="font-semibold text-[#087a43]" href={report.file} download>Download PDF</a>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
