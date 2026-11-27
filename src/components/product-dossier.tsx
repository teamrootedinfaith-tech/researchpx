"use client";

import type { Product } from "@/data/catalog";
import { certificatesForSku } from "@/data/certificates";
import { baseSku } from "@/lib/packs";
import { citationHref, factsFor, type Citation } from "@/data/facts";
import { componentNote, composition, materialForm, moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import { CertificateCard } from "@/components/certificate-card";
import Link from "next/link";
import { useId, type ReactNode } from "react";

function Accordion({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-[#d8ded5]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="text-[#48745e] group-open:hidden">+</span>
        <span aria-hidden="true" className="hidden text-[#48745e] group-open:inline">–</span>
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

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
  const baseId = useId();
  const rows = composition(product, option);
  const lotReports = certificatesForSku(option.sku).length
    ? certificatesForSku(option.sku)
    : certificatesForSku(baseSku(option.sku));

  if (!facts) return null;

  return (
    <section className="mt-2" aria-labelledby={`${baseId}-dossier`}>
      <h2 id={`${baseId}-dossier`} className="sr-only">Read it before you order.</h2>
      <div className="border-t border-[#d8ded5]">
        <Accordion title="Overview" open>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
            <div className="rounded-2xl border bg-white p-5 md:p-6">
              <h3 className="text-2xl font-[750] tracking-[-0.04em]">The listing</h3>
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
        </Accordion>
        <Accordion title="Chemistry">
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border bg-white p-5 md:p-6">
              <h3 className="text-2xl font-[750] tracking-[-0.04em]">Public identifiers</h3>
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
            <section className="rounded-2xl border bg-white p-5 md:p-6">
              <h3 className="text-2xl font-[750] tracking-[-0.04em]">In this vial</h3>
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
              {lotReports.some((report) => report.components.length > 1) && (
                <div className="mt-4 rounded-xl bg-white p-3 text-sm">
                  <p className="font-medium">Measured on the latest certificate</p>
                  <p className="mt-1 text-[#4d6558]">
                    Lot {lotReports[0].lot}, published {lotReports[0].date}. These are assay amounts for that lot, not a formula guaranteed on every vial.
                  </p>
                  <ul className="mt-2">
                    {lotReports[0].components.map((part) => (
                      <li key={part.name} className="flex justify-between gap-3 border-t py-1">
                        <span>{part.name}</span>
                        <span className="tabular-nums">{part.measured}</span>
                      </li>
                    ))}
                  </ul>
                </div>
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
        </Accordion>
        <Accordion title="Research">
          <div className="rounded-2xl border bg-white p-5 md:p-6">
            <h3 className="text-2xl font-[750] tracking-[-0.04em]">Published literature</h3>
            <p className="mt-3 max-w-3xl leading-relaxed">{facts.researchLead}</p>
            <p className="mt-3 text-sm text-[#4d6558]">
              Citations describe published experiments. They are not lot results, purity figures, or instructions for this vial.
            </p>
            <div className="mt-5">
              <CitationList citations={facts.citations} />
            </div>
          </div>
        </Accordion>
        <Accordion title="COA">
          <div className="grid gap-4">
            {lotReports.length === 0 ? (
              <section className="rounded-2xl border border-dashed bg-white p-5 md:p-6">
                <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Not on file</p>
                <h3 className="mt-2 text-xl">No certificate for this size</h3>
                <p className="mt-3 leading-relaxed text-[#3e574c]">
                  Wholesale Peptide Labs has not posted a certificate that names {product.name} at {option.size}. A report for a different size is not shown here.
                </p>
                <Link
                  href={`/help/?topic=${encodeURIComponent("Lot documentation")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`}
                  className="mt-4 inline-block underline underline-offset-4"
                >
                  Prepare a document request
                </Link>
              </section>
            ) : (
              <div className="grid gap-4">
                {lotReports.map((report) => (
                  <CertificateCard key={report.id} certificate={report} />
                ))}
              </div>
            )}
            <section className="rounded-2xl border bg-white p-5 md:p-6">
              <h3 className="text-xl">Handling</h3>
              <p className="mt-2 text-sm text-[#4d6558]">
                Taken from Wholesale Peptide Labs’ catalog, FAQ, and shipping policy. No reconstitution protocol is copied from those pages.
              </p>
              <dl className="mt-3 text-sm">
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Form</dt>
                  <dd className="mt-1 font-medium">
                    {product.group === "Supplies"
                      ? "Liquid diluent. The supplier lists 3 mL and 10 mL. No certificate was posted for this item."
                      : "Lyophilized powder. The supplier states that its research compounds are delivered in that form."}
                  </dd>
                </div>
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Storage</dt>
                  <dd className="mt-1 font-medium">
                    {product.group === "Supplies"
                      ? "No storage temperature is published for the diluent."
                      : "No numeric temperature is published. The supplier FAQ says most lyophilized compounds should be kept cool, dry, and away from direct light. Its shipping policy says lyophilized peptides remain stable at ambient temperatures throughout normal transport."}
                  </dd>
                </div>
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Reconstitution</dt>
                  <dd className="mt-1 font-medium">
                    Not published. The supplier listings and these certificates do not give a solvent or a volume. Bacteriostatic water is a separate catalog item, not a mixing instruction.
                  </dd>
                </div>
                <div className="border-t py-3">
                  <dt className="text-[#526559]">Label vs COA</dt>
                  <dd className="mt-1 font-medium">
                    {option.image.endsWith("/image-coming-soon.webp")
                      ? "No bottle photograph is on file for this size."
                      : "The vial photo is the ResearchPX bottle photograph for this size. Words such as “COA verified” on the label are not the certificate. Use the PDF linked above, and match its lot number to the vial you receive."}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </Accordion>
        <Accordion title="Questions">
          <div className="divide-y rounded-2xl border bg-white px-5">
            {[
              ...facts.faqs,
              {
                q: "Is a certificate of analysis available?",
                a: lotReports.length
                  ? "Yes, for this size. The COA section links the laboratory PDF and repeats the lot, date, and tests printed on it."
                  : "Not for this size. A certificate for a different size is not treated as a match.",
              },
              {
                q: "Can this be used in people or animals?",
                a: "No. ResearchPX listings are for laboratory research by people 21 or older. They are not for human or veterinary use, diagnosis, treatment, or personal consumption.",
              },
              {
                q: "Where are shipping and return terms?",
                a: `Express 2-Day Shipping is ${moneyExact(shippingMethods.find((method) => method.id === "two-day")?.price ?? 0)} and standard tracked is ${moneyExact(shippingMethods.find((method) => method.id === "ground")?.price ?? 0)} under ${moneyExact(freeShippingThreshold)}. Free Express 2-Day Shipping applies on orders of ${moneyExact(freeShippingThreshold)} or more, and on every Founder order. Handling time and the return window are not published.`,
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
        </Accordion>
      </div>
    </section>
  );
}
