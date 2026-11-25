"use client";

import type { Product } from "@/data/catalog";
import { citationHref, factsFor, type Citation } from "@/data/facts";
import { componentNote, composition, materialForm } from "@/lib/catalog";
import Link from "next/link";
import { useId, useState } from "react";

const tabs = ["Overview", "Chemistry", "Research", "Documents", "Questions"] as const;
type Tab = (typeof tabs)[number];

function CitationList({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) {
    return <p className="text-sm text-[#4d6558]">No paper is attached. See the note above for why.</p>;
  }
  return (
    <ol className="grid gap-4">
      {citations.map((citation) => (
        <li key={citation.pmid} className="rounded-xl border bg-white p-4">
          <a className="font-medium underline-offset-4 hover:underline" href={citationHref(citation)}>
            {citation.title}
          </a>
          <p className="mt-2 text-sm text-[#4d6558]">
            {citation.journal}. {citation.year}. PMID {citation.pmid}
            {citation.doi ? `. DOI ${citation.doi}` : ""}
          </p>
          <p className="mt-2 text-sm">
            <a className="underline underline-offset-4" href={`https://pubmed.ncbi.nlm.nih.gov/${citation.pmid}/`}>
              PubMed
            </a>
            {citation.doi && (
              <>
                {" · "}
                <a className="underline underline-offset-4" href={`https://doi.org/${citation.doi}`}>
                  DOI
                </a>
              </>
            )}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function ProductDossier({ product, option }: { product: Product; option: Product["options"][number] }) {
  const facts = factsFor(product.slug);
  const [tab, setTab] = useState<Tab>("Overview");
  const baseId = useId();
  const rows = composition(product, option);

  if (!facts) return null;

  return (
    <section className="mt-14 border-t-2 border-[#18382a] pt-6" aria-labelledby={`${baseId}-dossier`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id={`${baseId}-dossier`} className="text-3xl tracking-tight">
          Compound dossier
        </h2>
        <p className="font-mono text-sm text-[#577560]">{product.kind}</p>
      </div>
      <div className="mt-5 flex gap-2 overflow-x-auto" role="tablist" aria-label="Compound dossier sections">
        {tabs.map((item) => {
          const selected = tab === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              id={`${baseId}-${item}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              onClick={() => setTab(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm ${
                selected ? "bg-[#1b4a38] text-white" : "border bg-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${tab}`} className="mt-6" tabIndex={0}>
        {tab === "Overview" && (
          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
            <div className="rounded-2xl bg-[#f2f5f1] p-5 md:p-6">
              <h3 className="text-xl">What this listing is</h3>
              <p className="mt-3 leading-relaxed">{facts.overview}</p>
              <p className="mt-4 text-sm text-[#4d6558]">{product.overview}</p>
            </div>
            <dl className="rounded-2xl border bg-white p-5">
              {[
                ["Form", materialForm(product)],
                ["Appearance", facts.appearance],
                ["Intended use", "Laboratory research"],
                ["Human or veterinary use", "Not permitted"],
              ].map(([label, value]) => (
                <div key={label} className="border-b py-3 last:border-b-0">
                  <dt className="text-xs tracking-wide text-[#577560] uppercase">{label}</dt>
                  <dd className="mt-1">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {tab === "Chemistry" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl bg-[#f2f5f1] p-5 md:p-6">
              <h3 className="text-xl">Public identifiers</h3>
              <p className="mt-2 text-sm text-[#4d6558]">
                Taken from the linked record. If a field could not be checked, it is marked as not listed.
              </p>
              <dl className="mt-4">
                {facts.chemistry.map((row) => (
                  <div key={row.label} className="grid gap-1 border-t py-3 sm:grid-cols-[11rem_1fr]">
                    <dt className="text-sm text-[#526559]">{row.label}</dt>
                    <dd className="font-medium break-words">
                      {row.href ? (
                        <a className="underline underline-offset-4" href={row.href}>
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="rounded-2xl bg-[#f2f5f1] p-5 md:p-6">
              <h3 className="text-xl">In this vial</h3>
              <table className="mt-3 w-full text-left text-sm">
                <caption className="sr-only">Named components for the first catalog size</caption>
                <thead>
                  <tr className="text-[#526559]">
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
                <p className="mt-3 text-sm text-[#4d6558]">
                  {option.size} total per vial. Individual component weights are unpublished.
                </p>
              )}
                <p className="mt-3 text-sm text-[#4d6558]">
                  The table follows the catalog pack rule for the size selected above. It is not a lot assay.
                </p>
              {product.group === "Blends" && (
                <ul className="mt-4 grid gap-3">
                  {product.components.map((component) => {
                    const note = componentNote(component);
                    return (
                      <li key={component} className="rounded-xl bg-white p-3">
                        <p className="font-medium">{note.name}</p>
                        <p className="mt-1 text-sm text-[#4d6558]">{note.summary}</p>
                        {note.related && (
                          <Link href={`/products/${note.related.slug}/`} className="mt-2 inline-block text-sm underline underline-offset-4">
                            Open the {note.related.name} dossier
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}

        {tab === "Research" && (
          <div className="rounded-2xl border bg-white p-5 md:p-6">
            <h3 className="text-xl">Published literature</h3>
            <p className="mt-3 max-w-3xl leading-relaxed">{facts.researchLead}</p>
            <p className="mt-3 text-sm text-[#4d6558]">
              Citations describe published experiments. They are not lot results, purity figures, or instructions for this vial.
            </p>
            <div className="mt-5">
              <CitationList citations={facts.citations} />
            </div>
          </div>
        )}

        {tab === "Documents" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-dashed bg-white p-5 md:p-6">
              <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#3d8a62] uppercase">Not on file</p>
              <h3 className="mt-2 text-xl">Certificate of analysis</h3>
              <p className="mt-3 leading-relaxed text-[#3e574c]">
                No lot report is published for {product.name}. When a certificate is on file, this tab will name the compound, lot or batch, issuing laboratory, report date, and tests. Purity is not shown because no lot-specific result has been published.
              </p>
              <Link
                href={`/help/?topic=${encodeURIComponent("Lot documentation")}&ref=${encodeURIComponent(product.name)}#inquiry`}
                className="mt-4 inline-block underline underline-offset-4"
              >
                Prepare a document request
              </Link>
            </section>
            <section className="rounded-2xl bg-[#f2f5f1] p-5 md:p-6">
              <h3 className="text-xl">Handling</h3>
              <dl className="mt-3 text-sm">
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Storage temperature</dt>
                  <dd className="mt-1 font-medium">Not published for this lot.</dd>
                </div>
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Reconstitution</dt>
                  <dd className="mt-1 font-medium">
                    Not published. No solvent volume or concentration is specified. Bacteriostatic water is a separate supplies listing, not a recipe for this vial.
                  </dd>
                </div>
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Label artwork</dt>
                  <dd className="mt-1 font-medium">
                    Illustrations may show sample lot numbers or the words “COA verified.” Those lines are not certificates.
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}

        {tab === "Questions" && (
          <div className="divide-y rounded-2xl border bg-white px-5">
            {[
              ...facts.faqs,
              {
                q: "Is a certificate of analysis available?",
                a: "Not on file. The Documents tab explains what a future report would have to match.",
              },
              {
                q: "Can this be used in people or animals?",
                a: "No. ResearchPX listings are for laboratory research by adults. They are not for human or veterinary use, diagnosis, treatment, or personal consumption.",
              },
              {
                q: "Where are shipping and return terms?",
                a: "Rates, handling time, and the return window are not published. The shipping page lists what is already defined and what the owner still has to confirm.",
              },
            ].map((item) => (
              <details key={item.q} className="group py-1">
                <summary className="cursor-pointer list-none py-3 font-medium [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start justify-between gap-4">
                    {item.q}
                    <span aria-hidden="true" className="text-[#577560] group-open:hidden">
                      +
                    </span>
                    <span aria-hidden="true" className="hidden text-[#577560] group-open:inline">
                      –
                    </span>
                  </span>
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-[#3e574c]">{item.a}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
