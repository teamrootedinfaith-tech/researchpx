import type { BlogSection } from "./types";

/** Additional sections so each note stays in the 900–1400 word range without repeating another post. */
export const extraSections: Record<string, BlogSection> = {
  "what-hplc-purity-means-and-what-it-doesnt": {
    heading: "A worked reading of one percentage",
    paragraphs: [
      "Take a certificate that prints 96.2 percent by HPLC at 220 nanometers, with a C18 column and a stated gradient. The 96.2 is the area of the main peak divided by the areas the analyst included. It is not 96.2 percent of the vial's mass. To use the number well, write the wavelength and the column beside it. A later certificate at 214 nanometers is a different detector setting. United States Pharmacopeia General Chapter <621> is the reference for why those settings belong with the result. ICH Q2(R2) is the reference for why specificity is a property of a whole procedure, not of a naked percentage.",
      "If the same PDF also prints a second purity by a second method, do not average them. Averaging hides the disagreement that makes the second method worth running. FDA's 2015 guidance on analytical procedures is useful here as a reminder that a procedure has a purpose. One purpose is an impurity profile. Another purpose is an assay of content. The certificate's job is to keep those purposes on separate lines. Your notes should do the same.",
      "ResearchPX prints the figure that the supplier PDF prints, on the documents library, next to the compound and size. When that page calls out two reports whose printed values sit under a laboratory line of greater than 98 percent, it is quoting those reports. It is not inviting a reader to treat every other lot as if it shared one house percentage. Each lot keeps its own number, and that number keeps its own method.",
    ],
  },
  "hplc-vs-lc-ms-how-research-peptides-are-identified-and-purity-tested": {
    heading: "How to file the two results",
    paragraphs: [
      "A durable note has two headings even when one heading is empty. Under HPLC, record retention time if printed, wavelength, and area percent. Under mass, record the observed mass, the charge state if printed, and whether a calculated mass was shown for comparison. ICH Q2(R2) uses the word specificity for the hard part: a procedure that has been shown to distinguish the analyte. Most certificates do not include that demonstration. The empty specificity folder is an honest folder.",
      "Co-elution is the HPLC failure mode to remember. Two compounds leave the column together, one peak is drawn, and the area percent credits the main name with both areas. A mass spectrometer on that peak can show two masses and expose the overlap. That is the practical reason to want both techniques when the laboratory ran both. It is also the reason not to invent a mass when the laboratory ran only HPLC. United States Pharmacopeia General Chapter <621> will not supply the missing mass. FDA's 2015 guidance will not supply it either.",
      "On the ResearchPX documents library, open the PDF before you decide which column to fill. The library summary is a pointer. The method names inside the PDF are the data. If you are comparing two suppliers, compare method to method. An HPLC number next to an LC-MS number, unlabeled, is not a comparison. It is two measurements placed in a misleading row.",
    ],
  },
  "net-peptide-content-vs-purity": {
    heading: "A numerical habit that prevents a false conversion",
    paragraphs: [
      "Suppose a vial is labeled 10 mg and the certificate prints 98 percent HPLC purity and is silent on content. Multiplying 10 mg by 0.98 produces a figure that looks like peptide mass. It is not, unless the issuer defined the 98 percent as a mass fraction. The 10 mg is the labeled fill of whatever solid was dispensed. The 98 percent is an area ratio. They do not share a unit. ICH Q2(R1) is relevant because accuracy means something only after you know which quantity the procedure is accurate for. FDA's 2015 guidance makes the same point in the language of procedure purpose.",
      "When a certificate does print a content assay, record the counter-ion and the water result on the same page of your notes if they are present. Those rows explain why content and area percent diverge. United States Pharmacopeia General Chapter <621> still governs only the chromatographic row. It does not convert acetate or trifluoroacetate into peak area. Leaving the salt out of the story is how people over-read a chromatogram.",
      "ResearchPX does not calculate a net content figure for a PDF that lacks one. The documents library shows the printed purity. If you need content and it is absent, write absent. That single word will save a later calculation from starting.",
    ],
  },
  "how-to-verify-a-third-party-peptide-coa-with-the-lab": {
    heading: "A message that a laboratory can actually search",
    paragraphs: [
      "A usable inquiry quotes the report number, the date, the lot, and the compound, and asks a yes-or-no question: did you issue this report for this sample identifier. It attaches the PDF. It does not attach a product-page screenshot in place of the PDF. ISO/IEC 17025 is the standard to mention only if the PDF itself claims that accreditation. 21 CFR 211.194 is a description of laboratory-record elements you can use as your private checklist. It is not a form the peptide laboratory is obliged to adopt.",
      "If the reply confirms issuance but disputes a digit in the lot, believe the dispute until you can reconcile it. A single transposed character is a different sample. ICH Q2(R1) does not help you with a transposed character. Only the identifier does. FDA's 2015 guidance does not help you with it either, except as a reminder that records are supposed to identify the sample they discuss.",
      "File the reply with the PDF under the vial lot you actually have, and write confirmed, contradicted, or unanswered. Unanswered is a common and acceptable state. It means your evidence remains the PDF's own text, read with the limits in the other notes, not an independent confirmation. The documents library is still only the set of files ResearchPX has posted, not a log of laboratory replies.",
    ],
  },
  "what-a-peptide-coa-cannot-tell-you": {
    heading: "A list of silences worth keeping",
    paragraphs: [
      "After you read a certificate, write the silences down. No mass. No water. No endotoxin. No statement of who validated the method. No storage line. Each silence is a fact about the document. FDA's 2015 guidance is a catalog of topics a drug sponsor's file might cover. Using it as a menu of silences is fair. Using it to pretend those topics were tested is not. ICH Q2(R2) likewise describes validation characteristics a procedure can have. A certificate that does not discuss them has not shown them.",
      "United States Pharmacopeia General Chapter <621> will not tell you whether this lot was chromatographed under that chapter. 21 CFR 211.84 will not tell you that this research vial was released as a drug component. Those documents are in the reference list so the boundary stays visible. The certificate cannot tell you that a regulatory status exists when the page never claims one.",
      "The ResearchPX documents library is consistent with this limit. It shows printed results and does not backfill missing tests. When you summarize a lot for a colleague, include one sentence that lists what was not on the PDF. That sentence is the part people skip, and it is the part that keeps the summary true.",
    ],
  },
  "how-to-store-lyophilized-research-peptides": {
    heading: "Applying the papers without inventing a house rule",
    paragraphs: [
      "Wang's review and the Carpenter paper agree that residual water and the integrity of the closure matter for dried protein solids. They do not publish a temperature for a ResearchPX vial. If the label is blank on storage, your laboratory's own quality record can require a condition, but that requirement is yours. It should be labeled as yours. It should not be written back onto the manufacturer as if the certificate had said it.",
      "Opening a vial changes the situation the papers describe, because room air carries water. This note still will not describe dissolving the solid. It will say only that time spent open is time the closure is not the barrier Carpenter and colleagues treat as part of the product. Close the vial when you are not using it. Record the open date if your group keeps that record. Do not treat a careful habit as a new analytical result. The chromatogram does not update because the cap was replaced.",
      "The documents library and the product pages remain the site's own statements. This storage note is background from the formulation literature. Where those pages are silent, the literature does not become a silent specification. It becomes a reason to notice the silence.",
    ],
  },
  "why-research-peptides-ship-as-lyophilized-powder": {
    heading: "What to look for when the vial arrives",
    paragraphs: [
      "When a lyophilized vial arrives, the useful checks are documentary and visual in a narrow sense. Is the closure intact. Does the label's compound and lot match a posted certificate, if one exists for that size. Does the solid's appearance match a gross description on the label, if the label has one. Wang's review is the reason a dry solid is the usual traded form. It is not a reason to grade the cake by eye and call the grade a purity.",
      "Carpenter and colleagues discuss excipients because pharmaceutical cakes are designed. A research peptide label may name no excipient. Do not add one. The catalog mass is the labeled fill. Content assays, if you need them, have to be printed. The note on net peptide content is the companion for that distinction. This note only explains the dry form.",
      "Shipping offers, including any free-shipping threshold, are on the shipping page and in checkout. They are not properties of lyophilization. Keeping those sentences off this page avoids mixing a carrier offer with a chemical reason for drying.",
    ],
  },
  "peptide-lot-numbers-why-the-vial-and-the-coa-must-match": {
    heading: "Examples of mismatches that should stop you",
    paragraphs: [
      "A vial lot RPX-style string is only an illustration of form, not a real lot on this page. The pattern that matters is structural. A certificate lot with an extra letter, a missing hyphen, or a different size code is not a fuzzy match. 21 CFR 211.84's idea of a sampled component is the analogy: the sample identity is exact. 21 CFR 211.194's idea of a laboratory record is the analogy for the report: the identity sits in the record. FDA's 2015 guidance assumes the analytical record knows which sample it describes. None of these citations forgive a near miss.",
      "A second mismatch is temporal. A certificate dated years before a label's stated manufacture, with no explanation, is a question for the issuer, not a match by default. You may still be looking at a reissued copy. You may be looking at the wrong file. The verification note describes the question to send. Until the issuer answers, do not average the doubt away.",
      "ResearchPX posts files so the comparison can be made in public for the sizes that have PDFs. The documents library's instruction to match compound, size, and lot is the operational version of this page. If your notes and that page ever diverge, follow the stricter comparison. A match you talked yourself into is not a match.",
    ],
  },
  "endotoxin-and-full-panel-testing-on-research-peptide-coas": {
    heading: "Reading units without borrowing a limit",
    paragraphs: [
      "United States Pharmacopeia General Chapter <85> describes a bacterial endotoxins test. It also sits inside a pharmacopeia that sets limits for specific monographs. A research peptide certificate is not those monographs. If the certificate prints a result and a limit, quote both and say whose limit it is. If it prints a result and no limit, do not import a limit from a drug monograph. FDA's 2012 endotoxin guidance explains how firms discuss these tests for products under drug and device rules. It is context. It is not a limit stamped on a research vial.",
      "ICH Q2(R1) matters if the laboratory claims the endotoxin method was validated. Suitability of the lysate assay for a given sample is part of that conversation in the FDA guidance, because some materials interfere with the test. A certificate that reports a number has already applied whatever suitability steps the laboratory used. A certificate that reports nothing has not. 21 CFR 211.194 is again only a picture of a complete laboratory line: method, sample, result.",
      "On the documents library, resist the urge to treat a long test list on one peptide as the list that applies to the next peptide. Panels are per report. The two lots called out for printed purity under a greater-than-98-percent laboratory line are called out for that reason alone. Do not promote them into an endotoxin example. Open each PDF and copy the rows that are there.",
    ],
  },
  "what-research-use-only-means-for-peptide-materials": {
    heading: "How to quote the phrase",
    paragraphs: [
      "Quote the banner with the veterinary sentence and the age line, not a shortened slogan that drops the limit. The research-use policy page is the longer text. This article's not-legal-advice line stays attached to any quotation of the article. FDA's 2015 analytical guidance and 21 CFR 211.84 appear here only as contrasts: they describe drug-development and drug-component records. They show what this catalog is not claiming to be.",
      "A certificate posted beside a research-use sentence is still a laboratory report. The sentence does not erase a bad lot match, and a good lot match does not erase the sentence. Readers who want analytical detail should follow the documents library and the notes on HPLC, content, and endotoxin. Readers who want a legal classification should leave the site and talk to counsel. This page will not impersonate that conversation.",
      "The same restraint applies to literature notes on named peptides. A paper about cells or animals can be summarized. It cannot be slid under the research-use sentence and then pulled back out as a use. The sentence stays on top.",
    ],
  },
  "how-to-evaluate-a-research-peptide-supplier": {
    heading: "A table that survives a second reading",
    paragraphs: [
      "Build the table with rows you can show someone else. Lot string on the vial. Lot string on the PDF. Match or not. Tests named. Tests absent. Accreditation number checked or not checked. Catalog mass and whether a content assay exists. ISO/IEC 17025 belongs in the accreditation row only. ICH Q2(R1) belongs in a note about whether validation was provided, which will often be no. FDA's 2015 guidance belongs in a note about how much thicker a drug sponsor's file would be. 21 CFR 211.194 belongs as the reminder that a result should be tied to a sample.",
      "Leave price, shipping, and adjectives out of the analytical rows. A supplier can be easy to order from and still issue a thin certificate. A supplier can be slow to answer and still issue a certificate that names methods. Those are different scores. Mixing them produces a ranking nobody can audit. The ResearchPX catalog and documents library are the rows for this site. Apply the same table to anyone else.",
      "When the table is done, the decision is yours and your institution's. This note does not declare a winner. It declares the columns. If a column is empty, the evaluation says empty. That is the standard the other notes have been building toward.",
    ],
  },
  "what-is-ghk-cu": {
    heading: "Keeping the papers and the vial apart",
    paragraphs: [
      "The 1973 report, PMID 4349963, is a cell-culture paper about a serum tripeptide. The 2015 review, PMID 26236730, collects later published experiments around that tripeptide. Neither document knows your lot number. The GHK-Cu catalog page knows the masses ResearchPX lists and the words it uses for the copper complex. A posted certificate, if the documents library has one for your size, knows the printed analytical result. Three layers, three jobs.",
      "Copper in the name is a composition statement about the complex, as the catalog puts it. It is not an assay of copper content unless a certificate prints one. Glycyl-histidyl-lysine without copper is a different name. Do not drop the copper from the name when you quote the listing, and do not add a copper percentage the PDF does not state.",
      "Research use only stays in force. The cultured-cell experiments are not a use, and the review is not a specification. If you cite this note, cite the catalog for the vial and the PMIDs for the papers, and do not let the sentences trade places.",
    ],
  },
  "copper-peptides-in-research-ghk-cu-vs-ahk-cu": {
    heading: "Writing the names so they cannot collapse",
    paragraphs: [
      "Write glycyl-histidyl-lysine under GHK and alanyl-histidyl-lysine under AHK before you write any sentence about copper. The middle and last residues match. The first does not. The 1973 paper and the 2015 review are about the glycyl peptide. They are in this note so the GHK side has citations. They are not citations for a product we do not sell. AHK-Cu has no ResearchPX URL. Do not create one in a footnote.",
          "A certificate that says GHK-Cu cannot be reassigned by a reader who has been thinking about AHK. Lot match, already discussed, is compound match. Alanine versus glycine is a compound difference. The documents library will only help for the compound named on the PDF. If that compound is GHK-Cu, the file is about GHK-Cu. There is no second catalog URL to add, and a search box is not a product page.",
      "The comparison ends at identity. It does not rank the complexes, does not propose an experiment, and does not borrow results from one sequence for the other. Related names in a review are still different names.",
    ],
  },
  "semax-sequence-origin-and-the-research-record": {
    heading: "What to file under Semax",
    paragraphs: [
      "File the catalog page under listing: seven amino acids, ACTH-derived, 30 mg, lyophilized. File PMID 16996037 under rat hippocampus measurements reported by Dolotov and colleagues in 2006. File any posted certificate under the lot on the vial. Do not file the rat measurements under the lot. The paper did not test that lot. Do not file the lot's HPLC result, if it has one, as if it confirmed the 2006 expression measurements. Different questions.",
      "The sequence count of seven is the bridge between the catalog's wording and the paper's description of an ACTH 4–10 analog extended to that length. A bridge is not a spectral identification. If the certificate has a mass, that mass is the identification the laboratory printed. If it does not, you have a name and a literature analog, not a mass.",
          "Research use only. The rat study stays a rat study. This note's refusal to reprint experimental amounts is deliberate. Readers who need the authors' conditions can open the paper. They will not find those conditions rewritten here as a catalog fact.",
          "The 30 mg presentation is the listing's fill, not a figure from PMID 16996037. Keep the milligrams on the catalog side of your notes. Keep the rat hippocampus on the paper side. If a certificate prints a mass, that mass joins the catalog side only for the lot it names. The analog's seven-residue description explains the name. It does not replace the PDF.",
        ],
      },
  "selank-vs-semax-a-research-comparison": {
    heading: "Keeping the parent peptides visible",
    paragraphs: [
      "Tuftsin, in Najjar and Nishioka's 1970 Nature paper, PMID 4097539, is a tetrapeptide. Selank is the catalog's seven-residue analogue of that family, not the tetrapeptide itself. Semax is the catalog's seven-residue ACTH-derived peptide, tied in this note to Dolotov's 2006 description of an ACTH 4–10 analog. Equal length is a coincidence of counting. It is the weakest possible comparison and should not lead the table.",
      "The masses differ on purpose in the listings: 5 mg for Selank, 30 mg for Semax. Those fills are labels. They are not a potency ratio and not a content assay. Put them in a column marked labeled fill. Put analytical results in a different column that is allowed to stay blank.",
          "Do not cite this comparison as a reason to acquire both, or as a reason they address one question. The papers address different questions. The listings are different SKUs. The documents library will show PDFs only when those PDFs exist for each compound and size. A missing PDF for one does not borrow the other's PDF.",
          "Tuftsin's four residues and the ACTH fragment's history are the backgrounds. The catalog's seven-residue descriptions are the listings. Between those two layers sits whatever a current certificate prints, which may be only an HPLC line. Keep that line in the analytical column. Leave the papers in the literature column. The comparison is finished when those columns are no longer being mixed.",
        ],
      },
  "bpc-157-sequence-origin-and-what-the-literature-covers": {
    heading: "How far the 2011 survey can be carried",
    paragraphs: [
      "PMID 21548867 is a review by the group that published much of the laboratory work on this pentadecapeptide. Carrying it onto this site means acknowledging that a research record exists and that it is largely animal and isolated-preparation work. It does not mean importing the review's language about uses. The catalog page states the listing. The review states the authors' view of their field. Those voices should stay distinguishable.",
      "Fifteen residues is the length to remember. A certificate that reports a mass can be compared with the mass expected for that length only by someone doing that arithmetic from a trusted sequence source. This note does not print a calculated mass, because a wrong mass would be worse than none. If the PDF prints a mass, quote the PDF. If a posted certificate exists for your size, the documents library is where it is filed.",
          "No amounts from the papers are repeated here. Experimental conditions in a paper are not catalog text. Research use only remains the limit on the listing and on this summary.",
          "The catalog page is where the offered masses are printed. This note does not restate them as if they came from the 2011 survey. A reader who wants the vial sizes should follow the product link and read that page. A reader who wants the review should follow the PMID. Crossing those paths is how a research solid gets described with language the certificate never used.",
        ],
      },
  "bpc-157-vs-tb-500-what-differs-in-the-published-research": {
    heading: "Length, papers, and listings",
    paragraphs: [
      "Write 15 next to BPC-157 and 43 next to TB-500 before you write anything else. The 43 comes from the ResearchPX listing's statement that the supplier identifies TB-500 as a 43-amino-acid thymosin beta-4 peptide, consistent with the polypeptide Low and Goldstein characterized, PMID 7054160. The 15 comes from the pentadecapeptide literature surveyed under PMID 21548867. The numbers are the comparison. Effects are not.",
      "A blend that contains both names, such as GLOW, is a third SKU. It has a combined labeled mass on its own page. It is not evidence that the 1982 paper and the 2011 survey studied a blend. Composition questions go to the GLOW and KLOW note. This note stays with the single-compound records.",
          "Certificates stay single-compound as well. A TB-500 PDF does not document BPC-157. Lot, size, and compound have to match, on the documents library's own terms. The length difference is why a careless file name is not a small error.",
          "If you are filing both PDFs, give them separate folders named with the compound and the lot. Do not rely on a download date to tell them apart. The 1982 characterization and the 2011 survey can sit in a third folder marked literature, with the species or the chemical scope written on the folder. That filing habit is the comparison. It does not require a ranking, and it does not require any statement about what a laboratory should do with either solid beyond reading the label and the matched certificate.",
        ],
      },
  "mots-c-a-mitochondrial-peptide-research-profile": {
    heading: "Species and source, kept visible",
    paragraphs: [
      "PMID 25738459 reports cell and mouse experiments on a 16-residue peptide encoded in mitochondrial DNA. PMID 33473109 reports further mouse work. Both sentences need the species. Dropping the species is how a research profile becomes an overclaim. This site's listing already limits itself to cellular metabolism as the context researchers study. The blog should not be louder than the listing.",
      "The vial is a synthetic 10 mg solid. It is not a mitochondrial preparation. Encoded in mitochondrial DNA describes the gene's location in the papers. It does not describe the manufacturing route of the catalog solid. If a certificate prints a mass or an HPLC result, that printout is the analytical description of the lot. The 2015 paper is not.",
          "Research use only. Readers who open the papers will see the authors' measurements and their limits. This profile's job is to point at those papers and at the listing, and to refuse the translation from mouse to person.",
          "A 10 mg label is a fill weight on the catalog page. It is not the mass the 2015 authors used, and this note does not record their conditions. If a posted certificate for the 10 mg size prints an HPLC result, copy that result with its method. If no certificate is posted, say so. The mitochondrial origin of the sequence and the analytical result for a lot are unrelated documents that happen to share a name.",
        ],
      },
  "glow-vs-klow-whats-in-each-research-blend": {
    heading: "Precision stops where the listing stops",
    paragraphs: [
      "GLOW is GHK-Cu, BPC-157, and TB-500, with a 70 mg combined label. KLOW is those three plus KPV, with an 80 mg combined label. The difference of 10 mg between the combined labels is not a measurement of the KPV portion. It is the difference between two labeled totals. Treating it as a portion would invent a split the catalog does not publish. The component papers, PMID 4349963, PMID 21548867, and PMID 7054160, identify the separate names. They do not portion a blend.",
      "KPV has its own listing, lysine-proline-valine, and its own page. Linking that page is appropriate because KLOW names KPV and we sell KPV as a single compound. Linking it does not mean the single-compound page describes the amount of KPV inside KLOW. The amount inside KLOW is unpublished.",
      "Each blend still stands or falls on its own lot and its own certificate. Combined mass is a label. Purity is a printed test, or it is absent. Research use only applies to both vials. Composition is the only question this note agreed to answer.",
    ],
  },
};
