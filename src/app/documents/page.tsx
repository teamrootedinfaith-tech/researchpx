import type { Metadata } from "next";
import { catalog } from "@/data/catalog";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lot documents",
  description:
    "How to match a ResearchPX certificate of analysis to a vial label. No lot reports are published in this catalog yet.",
  alternates: { canonical: "/documents/" },
};

export default function DocumentsPage() {
  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">DOCUMENTATION</p>
      <h1 className="mt-2 text-5xl">Lot reports and COAs</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#3e574c]">
        A certificate of analysis is a laboratory document for one lot. This catalog does not publish those documents
        yet, and it does not display purity percentages.
      </p>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2">
        {[
          ["1", "Read the label", "Find the compound name and the lot or batch number printed on the vial you received."],
          ["2", "Match the report", "The COA should name the same compound and the same lot number."],
          ["3", "Check the source", "Note the issuing laboratory, the report date, and the tests listed."],
          ["4", "Ask if it is missing", "ResearchPX has no published lot reports. Prepare a document request with the product and lot, if you have one."],
        ].map(([step, title, copy]) => (
          <li key={step} className="rounded-xl border bg-white p-5">
            <p className="font-mono text-xs text-[#3d8a62]">{step}</p>
            <h2 className="mt-2 text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">{copy}</p>
          </li>
        ))}
      </ol>

      <aside className="mt-8 rounded-xl border border-dashed bg-white p-5">
        <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#3d8a62] uppercase">Placeholder</p>
        <h2 className="mt-2 text-2xl">Label artwork is not a COA</h2>
        <p className="mt-2 max-w-3xl leading-relaxed text-[#3e574c]">
          Product photographs are illustrations that identify catalog entries. Artwork may include sample lot numbers or
          lines such as “batch tested” or “COA verified.” Those lines are not certificates, and actual packaging may
          differ. Do not treat a number on a product photo as a released lot.
        </p>
        <Link href="/help/?topic=Lot%20documentation#inquiry" className="mt-4 inline-block underline underline-offset-4">
          Prepare a document request
        </Link>
      </aside>

      <section className="mt-12">
        <h2 className="text-3xl">Report status by entry</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b bg-[#f2f5f1] text-[#526559]">
              <tr>
                <th className="px-4 py-3 font-medium">Catalog entry</th>
                <th className="px-4 py-3 font-medium">Group</th>
                <th className="px-4 py-3 font-medium">Published COA</th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((product) => (
                <tr key={product.slug} className="border-b last:border-b-0">
                  <td className="px-4 py-3">
                    <Link href={`/products/${product.slug}/`} className="underline underline-offset-4">
                      {product.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{product.group}</td>
                  <td className="px-4 py-3">Not on file</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
