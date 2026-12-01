import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts04: BlogPost[] = [
  post({
    slug: "how-to-verify-a-third-party-peptide-coa-with-the-lab",
    title: "How to Verify a Third-Party Peptide COA With the Lab",
    description: "Questions to send a testing laboratory when you want to confirm that a peptide certificate belongs to the lot named on it.",
    referenceIds: ["iso-17025", "cfr-211-194", "fda-methods-2015", "ich-q2r1"],
    related: [{ href: "/documents/", label: "ResearchPX COA library" }],
    sections: [
      {
        heading: "Verification starts with the identifiers",
        paragraphs: [
          "A third-party certificate is only as useful as the link between the PDF and the container. Before you write to a laboratory, copy the report number, the laboratory's name as printed, the lot or batch, the compound name, and the date. Those are the identifiers a records clerk can search. A question that says only please confirm this purity leaves the laboratory to guess which file you mean.",
          "ISO/IEC 17025 describes competence requirements for testing laboratories, including impartiality and the control of records. It does not require a laboratory to answer a customer of their customer. Many peptide certificates are issued to the manufacturer, not to the later buyer. The laboratory may confirm a report to the party that commissioned it and decline, or limit, what it tells a downstream reader. That limit is part of the answer, not a reason to invent a confirmation the laboratory did not give.",
        ],
      },
      {
        heading: "What to ask, in plain language",
        paragraphs: [
          "Ask whether the laboratory issued the report number you are holding, on the date printed, for the lot printed. Ask which method name on the certificate corresponds to the result you are asking about. Ask whether the copy you have is complete, or whether the laboratory's file includes chromatograms or raw mass lists that were not in the PDF. Ask for the spelling of the sample identifier exactly as the laboratory recorded it.",
          "Do not ask the laboratory to rewrite the result, to compare your vial with a photograph, or to comment on a use. The useful reply is a yes or no on issuance, a quote of the sample identifier, and a statement of what the signed report contains. U.S. laboratory-record rules in 21 CFR 211.194 describe the elements of a laboratory record in drug production. They are a checklist for completeness, not a promise that a research-peptide laboratory will adopt that format.",
        ],
      },
      {
        heading: "Accreditation is a separate sentence",
        paragraphs: [
          "If the PDF claims accreditation, ask which standard and which certificate number. ISO/IEC 17025 accreditation, when it is current, is granted by an accreditation body for a scope of tests. A logo without a scope does not tell you that peptide HPLC was inside that scope. The laboratory or the accreditation body's public directory is the place to check the scope. A directory listing is evidence about the laboratory's accredited scope. It is not evidence about an unlisted lot.",
          "Absence of accreditation does not mean the chromatogram was fabricated, and presence of accreditation does not add tests that the report does not list. Keep those ideas in different sentences when you write up what you learned.",
        ],
      },
      {
        heading: "Compare the reply to the PDF and the vial",
        paragraphs: [
          "When a reply arrives, set it beside the PDF and the vial. The lot string should match character for character, including hyphens and letter case if the issuer treats case as significant. The compound name should match. The report number should match. If the laboratory says it did not issue the document, stop using that PDF as a certificate for the vial. If the laboratory says the copy is incomplete, ask for the missing pages rather than guessing at their contents.",
          "ICH Q2(R1) is relevant only if you asked about validation and the laboratory points you to a validation summary. Most replies will not include one. FDA's 2015 methods-validation guidance explains the kind of documentation drug sponsors retain. Quoting that guidance to a peptide testing lab may clarify the question you are asking. It does not convert the lab's reply into a regulatory filing.",
        ],
      },
      {
        heading: "What ResearchPX already posts",
        paragraphs: [
          "The [documents library](/documents/) posts supplier certificates for the compound and size named on each PDF, with the lot, laboratory, date, tests, and printed purity. That page is the public set. Verifying a certificate with the issuing laboratory is an additional check a buyer can attempt. It is not something the library performs for every file, and this note does not claim that every posted laboratory will answer a downstream inquiry.",
          "If a size has no posted certificate, there is no PDF to verify. The documents page says so for sizes without a report. Do not send a laboratory a product-page description in place of a report number.",
        ],
      },
      {
        heading: "Keep a record of the attempt",
        paragraphs: [
          "Save the PDF, the date you wrote, the address you used, and the reply. A non-answer is a record too. It means you do not have independent confirmation from the issuer. You still have the PDF's own text, which you can read with the limits described in the notes on HPLC and on what a certificate cannot say.",
          "Verification is document work. It does not change the powder, and it does not add a test the laboratory did not run. It tells you whether the paper trail points at the container you have.",
        ],
      },
    ],
  }),
  post({
    slug: "what-a-peptide-coa-cannot-tell-you",
    title: "What a Peptide COA Cannot Tell You",
    description: "Limits of a peptide certificate of analysis: what the printed tests cover, and what they leave unstated.",
    referenceIds: ["fda-methods-2015", "ich-q2r2", "cfr-211-84", "usp-621"],
    related: [
      { href: "/documents/", label: "ResearchPX COA library" },
      { href: "/blog/how-to-read-a-peptide-certificate-of-analysis/", label: "How to read a peptide COA" },
    ],
    sections: [
      {
        heading: "A certificate covers the tests it lists",
        paragraphs: [
          "A certificate of analysis reports the tests that were performed and the results that were printed. It does not report the tests that were never requested. A page with an HPLC line and no endotoxin line is an HPLC report. Readers sometimes treat a short certificate as if every compendial test had been done and had passed. That reading adds words the laboratory did not sign.",
          "FDA's 2015 guidance on analytical procedures is about documenting what a procedure measures for drugs and biologics. The lesson for a research certificate is narrower: look at the procedure named on the page. United States Pharmacopeia General Chapter <621> tells you how chromatography is discussed in the pharmacopeia. It does not mean the laboratory followed that chapter unless the certificate says so.",
        ],
      },
      {
        heading: "It is not a stability program",
        paragraphs: [
          "A result describes the sample the laboratory prepared when it ran the test. It does not describe the same container after months of storage unless a stability study is attached, with time points and conditions. Most peptide COAs used in research trade are single-time reports. If you need a statement about later change, and the PDF has none, the statement does not exist yet.",
          "The report date is the date of the report. It is not an expiration date unless a separate line says so. Do not convert a report date into a shelf-life by adding a round number of months. That arithmetic is yours, not the laboratory's.",
        ],
      },
      {
        heading: "It is not an identity proof beyond its method",
        paragraphs: [
          "ICH Q2(R2) discusses specificity as something a procedure can be shown to have. A certificate that lacks the specificity study leaves you with the result of the procedure, not with the study. An HPLC retention time without a mass, or a mass without a chromatogram, is partial. The note comparing HPLC and LC-MS explains why those partial pictures fail differently. A COA cannot tell you the half of the pair it did not run.",
          "Sequence confirmation, when it matters to your records, is whatever the certificate actually used: intact mass, fragmentation, or amino acid analysis. If none of those words appear, sequence confirmation was not reported. The catalog name on a website is the seller's name for the listing. It is not a spectral identification of your vial.",
        ],
      },
      {
        heading: "It does not travel to a different lot or size",
        paragraphs: [
          "Component testing rules such as 21 CFR 211.84 are about testing components before they are used in drug production. They are not a map of the research-peptide trade. They do illustrate a point that still applies to reading certificates: a test is tied to the sample that was taken. A passing result on lot A is not a result for lot B. A result on a 5 mg fill is not a result for a 10 mg fill unless the issuer says the sample covered both.",
          "On the ResearchPX [documents library](/documents/), a report is posted against the compound and size named on it. The page says a report for a different size is not treated as a match. That is the site's rule for its own library. It matches the more general point that certificates do not migrate.",
        ],
      },
      {
        heading: "It is not a set of instructions",
        paragraphs: [
          "A COA does not tell a laboratory how to handle a peptide beyond any storage line the certificate itself prints. It does not describe a study design, and it does not evaluate whether a material is appropriate for a particular experiment. Those decisions sit with the people running the work and with the policies of their institution. The certificate remains a sheet of results.",
          "Research use only, on this site, is a limit on what the catalog is. A COA inside that catalog is still a laboratory report. It does not widen into a finished-product specification by being posted next to a price.",
        ],
      },
      {
        heading: "Use the silence as data",
        paragraphs: [
          "When you finish reading, list the tests that are present and the tests you looked for and did not find. The second list is part of an accurate summary. A supplier evaluation that quotes only the largest number on the page has not read the certificate. It has read the headline.",
          "The documents page records printed purity and the tests the PDF names. Where the PDF is silent, the library does not invent a row. That silence is the correct public statement, and it is also the answer this note is written to protect.",
        ],
      },
    ],
  }),
];
