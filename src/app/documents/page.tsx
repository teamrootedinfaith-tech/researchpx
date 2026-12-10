import type { Metadata } from "next";
import { CertificateCard } from "@/components/certificate-card";
import { CoaLookup } from "@/components/coa-lookup";
import { CtaBand } from "@/components/cta-band";
import { SectionHeader } from "@/components/section-header";
import { Suspense } from "react";
import { catalog } from "@/data/catalog";
import { certificates, certificatesForSku, coaTestedLabel } from "@/data/certificates";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lot documents",
  description:
    "ResearchPX certificates of analysis for matching compound sizes, with lot, laboratory, date, tests, and printed purity.",
  alternates: { canonical: "/documents/" },
};

export default function DocumentsPage() {
  const unmatched = certificates.filter((item) => item.skus.length === 0);

  return (
    <div>
      <section className="bg-[#f6f7f5] px-6 py-6">
      <div className="mx-auto w-full max-w-[1100px]">
      <SectionHeader as="h1" eyebrow="COA library" title="Look up a lot." sub="Open the certificate for the compound and size on the vial." />
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-[#4d6558]">Loading the library.</p>}>
          <CoaLookup certificates={certificates} />
        </Suspense>
      </div>
      </div>
      </section>

      <section className="bg-[#f6f7f5] px-6 py-6">
      <div className="mx-auto w-full max-w-[1100px]">
      <SectionHeader title="How to read a certificate." sub="Match the vial to the PDF." />
      <ol className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          ["1", "Read the label", "Find the compound name and the lot or batch number printed on the vial you received."],
          ["2", "Match the report", "The certificate should name the same compound, the same size, and the same lot number."],
          ["3", "Check the source", "Note the issuing laboratory, the report date, the tests, and the purity as printed."],
          ["4", "Ask if it is missing", "PX H20 has no posted certificate. A report for a different size is not treated as a match."],
        ].map(([step, title, copy]) => (
          <li key={step} className="rounded-2xl border bg-white p-4 max-md:text-center">
            <p className="text-[13px] font-medium text-[#1a5c3a]">{step}</p>
            <h3 className="mt-2 text-base font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">{copy}</p>
          </li>
        ))}
      </ol>

      <aside className="mt-5 rounded-2xl border bg-white p-4 max-md:text-center">
        <h3 className="text-base font-bold">The label is not the COA</h3>
        <p className="mt-2 max-w-3xl leading-relaxed text-[#3e574c]">
          Bottle photos are the vials. Some labels print “COA verified” or a lot number. The PDF is the certificate. Match that lot to the vial in hand. Two reports print under the lab’s own &gt;98% line: CJC-1295 with DAC, lot 1300, 92.35%, and IGF1-LR3, lot 1400_IGF, 95.07%.
        </p>
      </aside>

      </div>
      </section>

      <section className="bg-white px-6 py-6">
      <div className="mx-auto w-full max-w-[1100px]">
      <SectionHeader title="Status by size." sub="Which catalog sizes have a posted PDF." />
        <ul className="mt-5 grid gap-3 md:hidden">
          {catalog.flatMap((product) =>
            product.options.map((option) => {
              const reports = certificatesForSku(option.sku);
              const latest = reports[0];
              return (
                <li key={option.sku} className="rounded-2xl border bg-[#f6f7f5] p-4 text-left">
                  <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                    {product.name}
                  </Link>
                  <p className="text-[#4d6558]">{option.size} · {option.pack}</p>
                  <p className="mt-2 break-words">{latest ? (latest.testedSize ? coaTestedLabel(latest) : `Lot ${latest.lot}`) : "Not on file"}</p>
                  {reports.length > 1 ? <p className="text-sm text-[#4d6558]">{reports.length} certificates</p> : null}
                  <p className="text-sm">{latest?.purity ? `${latest.purity}%` : "—"}</p>
                </li>
              );
            }),
          )}
        </ul>
        <div className="mt-4 hidden overflow-x-auto rounded-xl border bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-white text-[#526559]">
              <tr>
                <th className="px-4 py-3 font-medium">Catalog size</th>
                <th className="px-4 py-3 font-medium">Certificate</th>
                <th className="px-4 py-3 font-medium">Purity as printed</th>
              </tr>
            </thead>
            <tbody>
              {catalog.flatMap((product) =>
                product.options.map((option) => {
                  const reports = certificatesForSku(option.sku);
                  const latest = reports[0];
                  return (
                    <tr key={option.sku} className="border-b last:border-b-0">
                      <td className="px-4 py-3">
                        <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`} className="underline underline-offset-4">
                          {product.name}
                        </Link>
                        <span className="block text-[#4d6558]">
                          {option.size} · {option.pack}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {latest ? (
                          <a className="underline underline-offset-4" href={latest.file}>
                            {latest.testedSize ? coaTestedLabel(latest) : `Lot ${latest.lot}`}
                          </a>
                        ) : (
                          "Not on file"
                        )}
                        {reports.length > 1 && <span className="block text-[#4d6558]">{reports.length} certificates</span>}
                      </td>
                      <td className="px-4 py-3">
                        {latest?.purity ? `${latest.purity}%` : "—"}
                        {latest?.conforms === false && <span className="block text-[#9f2d2d]">Below the report’s &gt;98% line</span>}
                      </td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </div>
      </section>

      {unmatched.length > 0 && (
        <section className="mx-auto mt-12 w-full max-w-[1100px] px-6">
          <h2 className="text-3xl">Posted, but not a catalog size</h2>
          <p className="mt-3 max-w-2xl text-[#3e574c]">
            These certificates do not match a vial size on this site, so they are not marked on file for any product. No label image for them was available.
          </p>
          <div className="mt-4 grid gap-4">
            {unmatched.map((certificate) => (
              <CertificateCard key={certificate.id} certificate={certificate} />
            ))}
          </div>
        </section>
      )}
      <CtaBand tone="sage" title="Shopping for a vial?" sub="The catalog is ready to ship." href="/catalog/" label="Shop the catalog" />
    </div>
  );
}

