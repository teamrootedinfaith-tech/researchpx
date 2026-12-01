import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts06: BlogPost[] = [
  post({
    slug: "peptide-lot-numbers-why-the-vial-and-the-coa-must-match",
    title: "Peptide Lot Numbers: Why the Vial and the COA Must Match",
    description: "A lot number ties a peptide vial to one certificate. A mismatch means the report describes a different container.",
    referenceIds: ["cfr-211-84", "cfr-211-194", "fda-methods-2015"],
    related: [{ href: "/documents/", label: "ResearchPX COA library" }],
    sections: [
      {
        heading: "A lot is the unit that was tested",
        paragraphs: [
          "A lot or batch number is the manufacturer's name for one production quantity that is supposed to be uniform enough to share a record. The certificate of analysis uses that name to point at the sample the laboratory tested. If the string on the vial and the string on the PDF differ, the PDF is about a different lot than the one in your hand, even when the compound name is the same.",
          "21 CFR 211.84, written for drug-component testing, ties testing and approval to the component that was sampled. 21 CFR 211.194 describes laboratory records that identify the sample. Research peptides are not thereby drugs, and these citations are not legal advice. They are the clearest public statements of a simple record-keeping idea: a result belongs to the sample identity written beside it.",
        ],
      },
      {
        heading: "Compare the whole string",
        paragraphs: [
          "Compare every character. Hyphens, spaces, leading zeros, and letter suffixes are part of the identifier. A lot that ends in A and a lot that ends in B are different lots. A report that drops a prefix may be a shortened display, or it may be a different record. When you are unsure, keep both strings and ask the issuer, as the note on verifying a third-party certificate describes. Do not silently pick the closer match.",
          "Size belongs in the same comparison. The ResearchPX [documents library](/documents/) states that a certificate should name the same compound, the same size, and the same lot as the vial, and that a report for a different size is not a match. A correct lot number on the wrong fill is still the wrong document for that vial.",
        ],
      },
      {
        heading: "Labels and PDFs can disagree",
        paragraphs: [
          "The documents page also says that some labels print a lot number or the words COA verified, and that the PDF is the certificate. A label can be misprinted or can refer to a lot whose certificate was never posted. The analytical numbers live on the PDF. The identifier you received lives on the vial. Both have to be read. Neither one is allowed to correct the other without a new document.",
          "FDA's 2015 guidance on analytical procedures assumes the sample under test is identified in the records that support the procedure. A blog summary cannot identify your vial. Only the characters on the container and on the report can do that, and only when they agree.",
        ],
      },
      {
        heading: "What a match does and does not prove",
        paragraphs: [
          "A match means you are allowed to read the printed results as results about that container's lot and size. It does not upgrade the tests. An HPLC area percent remains an HPLC area percent. A missing endotoxin line remains missing. Matching prevents a true report from being applied to the wrong vial. It does not make a thin report into a thick one.",
          "A mismatch means you stop. You do not average two lots, and you do not use a catalog photo as a substitute identifier. The library is organized so a reader can see which posted file claims which size. If your lot is not among them, your lot does not have a posted certificate on this site.",
        ],
      },
      {
        heading: "Keep the pair together in your notes",
        paragraphs: [
          "Write the vial lot and the PDF lot on one line, and write match or mismatch. Add the compound and the size. Store the PDF under that lot string. Future you should not have to reconstruct the comparison from memory. Laboratory records exist so that reconstruction is unnecessary.",
          "That habit is the whole control. Everything else in the certificate, purity figures included, waits on this comparison.",
        ],
      },
    ],
  }),
  post({
    slug: "endotoxin-and-full-panel-testing-on-research-peptide-coas",
    title: "Endotoxin and Full-Panel Testing on Research Peptide COAs",
    description: "Endotoxin testing is a named assay, often a bacterial endotoxins test. A certificate includes it only when that assay is printed.",
    referenceIds: ["usp-85", "fda-endotoxin-2012", "ich-q2r1", "cfr-211-194"],
    related: [{ href: "/documents/", label: "ResearchPX COA library" }],
    sections: [
      {
        heading: "Endotoxin is a specific test, not a mood",
        paragraphs: [
          "Endotoxin results, when they appear on a peptide certificate, refer to a measurement of bacterial endotoxin, classically by a lysate assay described in United States Pharmacopeia General Chapter <85>, the Bacterial Endotoxins Test. FDA's 2012 questions-and-answers guidance on pyrogen and endotoxins testing explains how that family of tests is discussed for drugs and devices. A research certificate either reports such a test or it does not.",
          "There is no single phrase, full panel, with a fixed list that every peptide laboratory has agreed to run. The panel is the list printed on the certificate in front of you. If endotoxin is not on that list, the lot was not reported for endotoxin in that document. Adding the word full does not create the missing row.",
        ],
      },
      {
        heading: "How an endotoxin line should be read",
        paragraphs: [
          "Read the unit and the limit together. Endotoxin results are commonly expressed in endotoxin units relative to a mass or a volume. A number without a unit is incomplete. A limit without a result is a specification someone hoped to meet, not a result. 21 CFR 211.194 describes laboratory records as including the result, not only the intention to test. Use that as a reading habit even though a research COA is not a drug-production record.",
          "The FDA guidance discusses methods and their suitability. It does not authorize a reader to treat a passing endotoxin line as a statement about sterility, bioburden, or every microbial question. Those are different tests. A certificate that reports endotoxin has reported endotoxin.",
        ],
      },
      {
        heading: "Other rows people lump into a panel",
        paragraphs: [
          "Certificates sometimes also list water, residual solvents, counter-ion, or amino acid analysis. Each of those is its own method, with its own validation story under a guideline such as ICH Q2(R1) if the laboratory even claims validation. Lumping them into one pass/fail hides which method failed to appear. Make a row for each named test and a separate note for each test you expected and did not find.",
          "Chromatographic purity remains a different row from endotoxin. A high area percent does not imply a low endotoxin result, and a low endotoxin result does not imply anything about peak area. The note on HPLC purity explains the chromatographic side. This note exists so the endotoxin side is not borrowed from it.",
        ],
      },
      {
        heading: "What ResearchPX posts",
        paragraphs: [
          "The [documents library](/documents/) shows the tests and the printed purity on each posted supplier PDF. It does not assert that every PDF includes an endotoxin assay. Open the file and read the test list. Where the library's summary names tests, those names come from the report. Where it does not mention endotoxin, do not assume the assay was run.",
          "Two posted reports are called out on that page because their printed purity sits under a greater-than-98-percent line used by the laboratory. That call-out is about the printed chromatographic figure. It is not an endotoxin statement. Keep the subjects apart when you cite the page.",
        ],
      },
      {
        heading: "A limited conclusion",
        paragraphs: [
          "Endotoxin testing is meaningful when the method, the unit, and the result are printed. Full-panel language is meaningful only as a pointer to an actual list. The careful record quotes the list. It does not upgrade a short certificate, and it does not turn a research material into a sterile finished drug.",
          "If your work requires an endotoxin number and the certificate has none, the number is unavailable from that certificate. The next honest step is to ask the issuer whether a result exists, not to copy a result from another lot.",
        ],
      },
    ],
  }),
  post({
    slug: "what-research-use-only-means-for-peptide-materials",
    title: "What 'Research Use Only' Means for Peptide Materials",
    description: "How ResearchPX uses the phrase research use only: a limit on the catalog, not legal advice and not a finished-product claim.",
    referenceIds: ["fda-methods-2015", "cfr-211-84"],
    related: [
      { href: "/research-policy/", label: "Research use policy" },
      { href: "/documents/", label: "ResearchPX COA library" },
    ],
    sections: [
      {
        heading: "Not legal advice",
        paragraphs: [
          "This note explains how the phrase research use only is used on the ResearchPX site. It is not legal advice, not a regulatory opinion, and not a determination of how any agency would classify a particular vial. Laws and guidance change, and they depend on facts this page does not have. Questions of that kind belong with qualified counsel and with the institution where the work happens.",
          "The site states, in its banner and on its policy pages, that materials are for research use only, are not for human or veterinary use, and are offered to adults 21 and older. Those sentences are limits on the catalog. They are not a claim that a peptide has been reviewed as a drug, a device, or a food.",
        ],
      },
      {
        heading: "What the phrase is doing on a product page",
        paragraphs: [
          "A product page describes a research material: a name, a mass, a price, and, when a certificate is posted, a link to that certificate's printed results. Research use only tells a reader not to treat that description as a finished-product label. FDA's 2015 guidance on analytical procedures is about drugs and biologics that are being developed under drug rules. Citing it here marks the contrast. A research listing is not that development file.",
          "21 CFR 211.84 is similarly about component control in drug manufacture. It is cited in other notes as a picture of how sample identity works. It is not cited here to say that a research peptide has passed component release for drug production. The opposite reading is the one that fits the phrase on the banner.",
        ],
      },
      {
        heading: "What the phrase does not hide",
        paragraphs: [
          "Research use only is not a substitute for reading a certificate. If a purity figure is printed, it is still printed. If a lot number disagrees with the vial, it still disagrees. The phrase does not excuse a missing report, and it does not invent a report. The [documents library](/documents/) remains the public list of posted supplier certificates, with the numbers those certificates print.",
          "The phrase also does not describe an experiment. It does not choose a study design, a species, or a laboratory method. Those choices are outside a catalog. A reader who wants the published literature on a named compound can use the compound notes on this blog, which summarize papers without turning them into instructions.",
        ],
      },
      {
        heading: "How to repeat the limit without adding claims",
        paragraphs: [
          "When you cite a ResearchPX page in your own notes, keep the research-use sentence beside the citation. Do not drop it in order to make a shorter quote. Do not add outcomes the page did not state. The catalog sells research materials and posts supplier certificates. That is the record.",
          "If a secondary writer describes these vials as finished goods for personal use, that description conflicts with the site. This note exists so the site's own phrase can be read in its actual, narrower sense.",
        ],
      },
      {
        heading: "Where to read the policy itself",
        paragraphs: [
          "The research-use policy page is the longer statement. This article is a guide to that phrase, not a replacement. The policy, the banner, and the age line are the controlling sentences on the site. Nothing in a blog post loosens them.",
          "Again, for emphasis: this explanation is not legal advice. It does not tell you how to comply with a statute, and it does not classify your work.",
        ],
      },
    ],
  }),
  post({
    slug: "how-to-evaluate-a-research-peptide-supplier",
    title: "How to Evaluate a Research Peptide Supplier",
    description: "A document-based way to compare research peptide suppliers: lot match, named tests, and what the certificate leaves blank.",
    referenceIds: ["iso-17025", "cfr-211-194", "ich-q2r1", "fda-methods-2015"],
    related: [
      { href: "/documents/", label: "ResearchPX COA library" },
      { href: "/catalog/", label: "ResearchPX catalog" },
    ],
    sections: [
      {
        heading: "Evaluate the paperwork you can check",
        paragraphs: [
          "A research peptide supplier can be compared on documents a reader can open: the catalog description, the lot number on the vial, and the certificate issued for that lot. Marketing sentences that cannot be tied to a report are not evidence. ISO/IEC 17025 is relevant when a laboratory claims accreditation. The claim is checkable only against the scope and the certificate number, as the note on verifying a third-party COA explains.",
          "21 CFR 211.194 is a drug-laboratory record rule, not a scorecard for the research trade. It is useful as a list of absences. A record that names the sample, the method, and the result is more informative than a record that names only a percentage. You can apply that preference without pretending the supplier runs a pharmaceutical quality system.",
        ],
      },
      {
        heading: "Read the test list, not the adjective",
        paragraphs: [
          "Suppliers use words like tested and verified. The evaluation is the list under those words. HPLC area percent, mass, water, counter-ion, and endotoxin are different lines. ICH Q2(R1) explains why a procedure's specificity and accuracy matter when someone claims a method was validated. A supplier that does not provide the validation has not provided it. Score the gap instead of filling it.",
          "FDA's 2015 methods guidance is a map of what drug sponsors document. Use it to notice when a research certificate is shorter than that map. Do not use it to imply the supplier has filed anything. An accurate evaluation says the certificate contains these named tests and does not contain these others.",
        ],
      },
      {
        heading: "Lot match is not optional",
        paragraphs: [
          "A supplier that cannot connect a vial lot to a certificate cannot be evaluated on analytical results, because the results are not shown to be about that vial. The ResearchPX [documents library](/documents/) posts certificates against compound and size and tells readers to match the lot. Whatever you think of this catalog, that matching step is the minimum for any seller. Skip it and the rest of the comparison is about a PDF in the abstract.",
          "Ask whether older lots remain available as documents after the vial is shipped. A supplier that shows only a sample certificate, labeled as typical, has not shown your lot. Typical is not a lot number.",
        ],
      },
      {
        heading: "Catalog clarity is part of the record",
        paragraphs: [
          "The [catalog](/catalog/) should state what the vial contains in words a reader can check against a certificate: compound, mass, and whether the solid is lyophilized when that is the form. Blends should name their components. Where ResearchPX does not publish a per-component split, the catalog says the labeled mass is combined. An evaluation should praise a clear combined-mass statement more than a precise-looking split that is not actually published.",
          "Prices and shipping terms belong on those pages, not in a purity story. Do not treat a low price as an analytical result, or a shipping offer as a certificate. They are commercial terms. Read them on the pages that state them.",
        ],
      },
      {
        heading: "What not to put in the score",
        paragraphs: [
          "Do not score suppliers on outcomes this site does not claim. Do not invent urgency, and do not treat a single area percent as a complete identity. Do not assume every COA includes endotoxin or a mass spectrum. The notes on HPLC, net content, and endotoxin are the reasons those assumptions fail.",
          "An evaluation written this way is mostly a table: lot matched or not, tests named, tests absent, accreditation scope checked or not. The table is less exciting than a slogan. It is also the part a second reader can audit.",
        ],
      },
    ],
  }),
];
