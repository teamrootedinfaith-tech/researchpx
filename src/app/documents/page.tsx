import type { Metadata } from "next";
import { CertificateCard } from "@/components/certificate-card";
import { CoaLookup } from "@/components/coa-lookup";
import { Suspense } from "react";
import { catalog } from "@/data/catalog";
import { certificates, certificatesForSku } from "@/data/certificates";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lot documents",
  description:
    "ResearchPX certificates of analysis copied from the supplier for matching compound sizes, with lot, laboratory, date, tests, and printed purity.",
  alternates: { canonical: "/documents/" },
};

export default function DocumentsPage() {
  const unmatched = certificates.filter((item) => item.skus.length === 0);

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">COA LIBRARY</p>
      <h1 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">Look up a lot.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#3e574c]">
        Every posted PDF is a supplier certificate for the compound and size named on it. The purity figure is the number printed on that report.
      </p>
      <div className="mt-6">
        <Suspense fallback={<p className="text-sm text-[#4d6558]">Loading the library.</p>}>
          <CoaLookup certificates={certificates} />
        </Suspense>
      </div>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2">
        {[
          ["1", "Read the label", "Find the compound name and the lot or batch number printed on the vial you received."],
          ["2", "Match the report", "The certificate should name the same compound, the same size, and the same lot number."],
          ["3", "Check the source", "Note the issuing laboratory, the report date, the tests, and the purity as printed."],
          ["4", "Ask if it is missing", "Bacteriostatic water has no posted certificate. A report for a different size is not treated as a match."],
        ].map(([step, title, copy]) => (
          <li key={step} className="rounded-xl border bg-white p-5">
            <p className="font-mono text-xs text-[#1a5c3a]">{step}</p>
            <h2 className="mt-2 text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">{copy}</p>
          </li>
        ))}
      </ol>

      <aside className="mt-8 rounded-xl border bg-white p-5">
        <h2 className="text-2xl">The label is not the COA</h2>
        <p className="mt-2 max-w-3xl leading-relaxed text-[#3e574c]">
          Bottle photos are the vials. Some labels print “COA verified” or a lot number. The PDF is the certificate. Match that lot to the vial in hand. Kisspeptin-10 and CJC-1295 (No DAC) have no bottle photo yet. Two reports print under the lab’s own &gt;98% line: CJC-1295 with DAC, lot 1300, 92.35%, and IGF1-LR3, lot 1400_IGF, 95.07%.
        </p>
      </aside>

      <section className="mt-12">
        <h2 className="text-3xl">Status by size</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[44rem] text-left text-sm">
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
                            Lot {latest.lot}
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
      </section>

      {unmatched.length > 0 && (
        <section className="mt-12">
          <h2 className="text-3xl">Posted, but not a catalog size</h2>
          <p className="mt-3 max-w-2xl text-[#3e574c]">
            These supplier certificates do not match a vial size on this site, so they are not marked on file for any product. No label image for them was available.
          </p>
          <div className="mt-4 grid gap-4">
            {unmatched.map((certificate) => (
              <CertificateCard key={certificate.id} certificate={certificate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

