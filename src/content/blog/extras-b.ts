import type { BlogSection } from "./types";

/** Second added section for notes that were still short of 900 words. */
export const extraSectionsB: Record<string, BlogSection> = {
  "peptide-lot-numbers-why-the-vial-and-the-coa-must-match": {
    heading: "What to write down before you file the PDF",
    paragraphs: [
      "Copy four strings into one line of your own notes before you save the file: the compound name as printed on the vial, the size as printed on the vial, the lot as printed on the vial, and the lot as printed on the certificate. If any of the four disagrees with the others, stop and set the PDF aside. A later reader of your notes should be able to see the disagreement without opening either object again. 21 CFR 211.194 is the laboratory-records provision that makes a complete record the point of a laboratory document. You are not running a finished-product quality unit by copying four strings. You are refusing to file a report against a vial it does not name.",
      "Rename the file with the compound, the size, and the lot, in that order. A download named by the laboratory's portal is useful only until the next download overwrites the habit. The documents library already posts files against compound and size. Your copy should be at least that specific. If the certificate has a date and the vial does not, the date stays on the certificate. Do not invent a vial date to make the two lines look parallel.",
    ],
  },
  "endotoxin-and-full-panel-testing-on-research-peptide-coas": {
    heading: "A panel is the list that was printed",
    paragraphs: [
      "Call a panel full only when you can point at the lines that make it full for your purpose. If your purpose is identity plus an HPLC area percent, two lines can be the whole panel. If your purpose includes bacterial endotoxin, the panel includes an endotoxin line or it does not. FDA's 2012 questions-and-answers document and USP <85> describe endotoxin testing as a defined assay with its own reportable result. They do not say that an HPLC chromatogram implies that assay. Write the test names you saw. Leave a blank where a name was absent. A blank is more accurate than a borrowed word.",
      "Units stay attached to the number. An endotoxin result without EU or a similar unit is an unfinished line, not a small number. An HPLC result without a wavelength is an unfinished line of a different kind. Do not convert one into the other. The documents library's job is to show the printed tests. Your job, if you are comparing lots, is to compare only the tests both certificates actually share.",
    ],
  },
  "what-research-use-only-means-for-peptide-materials": {
    heading: "A sentence you can paste without expanding it",
    paragraphs: [
      "This is not legal advice. A usable quotation of the catalog phrase is short: research use only, not for human or veterinary use, 21+. Anything you add after that sentence is your own comment, and it should be labeled as a comment. The phrase does not become a method, a permission, or a description of a study. It does not fill in a missing certificate, and it does not change the compound named on a listing. If a paper you are reading used a peptide in animals or in cells, that paper's scope stays in the citation. The catalog phrase does not import the paper, and the paper does not widen the catalog phrase.",
      "When you cite both, put them in different clauses. One clause names the listing and the phrase printed on the site. The other clause names the author, the year, and the PMID. Readers can then see which sentence is a sales-page limit and which sentence is a literature pointer. Mixing them into one sentence is how a research-use legend starts to sound like a summary of a study. It is not a summary of a study. The research-policy page is the site's longer statement of the same limit. This note does not replace that page, and it does not interpret it for a particular laboratory's rules.",
      "Keep the same restraint in a table. A column headed use should not be filled with the legend as if the legend were an application. Leave the column off, or fill it with the words research material and a pointer to the certificate. The legend is already in the footer of the site. Repeating it as a specification, next to mass and lot, makes it look like a tested attribute. It was not tested. It was printed.",
    ],
  },
  "how-to-evaluate-a-research-peptide-supplier": {
    heading: "What a second visit should still show",
    paragraphs: [
      "Evaluate the same lot twice, a day apart, from the public pages only. The compound name, the size, the lot on the certificate, and the purity figure should still match your notes. If the figure changed without a new document, write that down as a change in the public record, not as a better number. ISO/IEC 17025:2017 is about laboratory competence and records. It is not a badge you can infer from a tidy PDF. A supplier evaluation can ask whether the laboratory is named. It cannot award the laboratory a status the certificate does not print.",
      "Blends are evaluated on the words the listing uses. If the listing says a labeled mass is the combined mass of named components, and does not give each component its own mass, your table should say combined and stop. Filling the empty cells with a guess makes the supplier look more specific than the page. The catalog page for a single compound should likewise be judged on the mass it prints, not on a mass you remember from a paper. Papers and listings answer different questions, and a supplier who keeps them apart is easier to read than a supplier who slides a study into a product description.",
    ],
  },
  "what-is-ghk-cu": {
    heading: "Three facts that are enough",
    paragraphs: [
      "Three facts carry this note. First, GHK is the tripeptide glycyl-histidyl-lysine, the serum peptide Pickart and Thaler reported in 1973, PMID 4349963, from cell-culture work. Second, the catalog listing is the copper complex of that tripeptide, with the labeled masses printed on the GHK-Cu page, including the 50 mg vial. Third, a posted certificate, when one is posted, is an analytical report for a lot and a size, read by the rules in the COA notes. None of the three facts is a substitute for the others. A review such as Pickart and colleagues, 2015, PMID 26236730, can sit beside the first fact as further reading. It does not change the second fact, and it does not generate the third.",
      "If you are writing a methods section of your own, cite the paper you actually used and describe your own conditions there. Do not point that section at this blog, and do not point it at the catalog page. The catalog page is a sales record of a research solid. The blog is a reading note. Neither one is a laboratory method. Research use only.",
    ],
  },
  "copper-peptides-in-research-ghk-cu-vs-ahk-cu": {
    heading: "A comparison that stays on the page you can open",
    paragraphs: [
      "Write the residues in a two-line note and leave it there. GHK is glycine, histidine, lysine. AHK replaces the glycine with alanine. That single replacement is why the names are not interchangeable and why a certificate for one cannot document the other. The 1973 Pickart and Thaler paper, PMID 4349963, is about the glycine peptide in cell culture. It is not a paper about the alanine peptide, and this note will not pretend that a later review erases the difference. The catalog sells GHK-Cu. It does not sell AHK-Cu, and there is no AHK-Cu URL on this site to attach.",
      "The copper in the complex name is part of the catalog identity for GHK-Cu. It is not a license to treat every copper-associated tripeptide as the same SKU. When a certificate says GHK-Cu, the vial you compare it with must say GHK-Cu, in the same size, with the same lot. Alanine does not hide inside a glycine lot because both sequences are short. Short sequences are easier to mix up in a filename, which is a reason to type the three letters, not a reason to skip them.",
      "Keep literature and inventory in separate sentences. A sentence about cell culture belongs with the PMID. A sentence about a 50 mg vial belongs with the listing. A sentence about an HPLC area percent belongs with the PDF that printed it. If you cannot point at the PDF, omit the percentage. The documents library is the public list of posted reports. AHK-Cu will not appear there as a ResearchPX product, because it is not one.",
    ],
  },
  "semax-sequence-origin-and-the-research-record": {
    heading: "A filing order for the analog",
    paragraphs: [
      "File Semax in four lines. Line one is the catalog sentence: a synthetic seven-amino-acid peptide derived from an ACTH fragment, lyophilized, 30 mg. Line two is the sequence description used on this site: the ACTH 4–10 fragment extended with the tripeptide Pro-Gly-Pro, seven residues in all. Line three is the paper you can open, Dolotov and colleagues, 2006, PMID 16996037, which is a rat study and stays a rat study. Line four is the certificate, if a certificate is posted for that size and lot. The four lines do not get merged. In particular, line three does not donate conditions, amounts, or outcomes to line one.",
      "The name Semax is the name on the listing. This note does not rename it and does not append a second code. If a paper uses the same name, cite the paper. If you are unsure a paper is about this seven-residue analog, do not cite it. One confident PMID is enough. A pile of uncertain citations is worse than a short reference list, because a reader cannot check a citation you only half remember. The documents library remains the place to see whether a supplier PDF exists for the 30 mg presentation. Absence of a PDF is recorded as absence, not filled from the paper.",
    ],
  },
  "selank-vs-semax-a-research-comparison": {
    heading: "Two listings, two parents, one habit",
    paragraphs: [
      "Selank's parent on the catalog page is tuftsin. Najjar and colleagues described tuftsin in 1970, PMID 4097539, as a tetrapeptide. The listing calls Selank a seven-amino-acid analogue of that peptide, in a 5 mg vial. Semax's parent on its catalog page is an ACTH fragment, and the listing calls Semax a seven-amino-acid peptide in a 30 mg presentation. The shared word seven is not a shared identity. Write the parent next to the name every time you put the two in one paragraph, so the paragraph cannot be skimmed as a claim that the peptides are the same compound.",
      "Compare certificates only when each compound has its own certificate. A Selank PDF does not describe the Semax vial, even if both files came from the same laboratory and both report an HPLC area percent. The method can be similar. The sample identity is not. Lot, size, and compound still have to match inside each pair. The documents library posts files against the compound named on the file. Use that pairing. Do not build a third, imaginary certificate that covers both SKUs.",
      "Leave outcomes out of the comparison. The Dolotov paper is a rat paper about the ACTH-related analog. It is not a paper about Selank, and it is not a reason to rank the two listings. Ranking is not a reading of the record. A reading of the record says which parent, which length, which catalog mass, and which PMID. That is the comparison this note is willing to make.",
    ],
  },
  "bpc-157-sequence-origin-and-what-the-literature-covers": {
    heading: "What the survey is allowed to support",
    paragraphs: [
      "The 2011 survey by Sikiric and colleagues, PMID 21548867, is a literature review of BPC-157 research, largely in animal and in vitro settings. Citing it supports a narrow statement: this 15-residue peptide has a published research record that a reader can open. Citing it does not support a statement about a person, a preparation step, or a catalog mass. The catalog masses live on the BPC-157 listing. The survey does not set those masses, and this note does not copy experimental conditions out of the papers the survey discusses.",
      "Fifteen residues is the identifying length used here. It is not a calculated mass, and this note does not print one. If a certificate prints a mass or an HPLC result, that number belongs to the lot on the certificate. File it with the lot. The survey stays in the literature folder. Research use only. A reader who wants the listing's offered sizes should use the product page. A reader who wants the review should use the PMID. Those are different errands.",
    ],
  },
  "bpc-157-vs-tb-500-what-differs-in-the-published-research": {
    heading: "A difference list that does not rank",
    paragraphs: [
      "Put the differences in a list and stop when the list is factual. BPC-157, on this site, is the 15-residue peptide discussed by Sikiric and colleagues, PMID 21548867. TB-500, on this site, is the supplier's 43-amino-acid thymosin beta-4 peptide, with the 10 mg vial named on the TB-500 listing, and with the older chemical literature represented by Low and Goldstein, PMID 7054160. Fifteen is not forty-three. A review of one peptide is not a characterization of the other. The two listings are different catalog items, and a certificate for one is silent about the other.",
      "Do not add a row for combined use. This note is not a blend note. GLOW and KLOW are separate listings, and they say when a labeled mass is a combined mass. A comparison of the two single peptides does not become a statement about those blends, and it does not become a statement about what a laboratory ought to acquire. Acquisition is a purchasing decision. The published difference is a reading difference: different length, different parent literature, different catalog page.",
      "If both PDFs are in front of you, compare each PDF to its own vial and then put the pen down. Matching lots across two compounds is not a goal. The lots should not match, because the compounds differ. A copied lot number on the second file is a warning, not a convenience. File them in separate folders named with the compound. The length gap is the reason a vague filename is a real error.",
    ],
  },
  "mots-c-a-mitochondrial-peptide-research-profile": {
    heading: "What the profile will not absorb",
    paragraphs: [
      "The profile has four edges. MOTS-c is described on the listing as a 16-amino-acid peptide encoded in mitochondrial DNA, sold as a 10 mg lyophilized vial. Lee and colleagues, Cell Metabolism, 2015, PMID 25738459, is the paper named for the mitochondrial peptide's publication. Reynolds and colleagues, 2021, PMID 33473109, is a second paper a reader can open. A posted certificate, if one exists for the 10 mg size, is an analytical document and not a restatement of either paper. Each edge stays on its own line. The profile does not absorb a mouse experiment into the vial, and it does not absorb the vial's fill weight into the paper.",
      "Write the species or the system in the same sentence as any finding you mention from those papers, and then stop. Do not translate the finding into a sentence about people. Do not translate it into a sentence about how to handle the solid beyond the dry-storage note elsewhere on this blog. The 10 mg figure is the catalog fill. It is not a quantity taken from the 2015 paper, and this note does not record the authors' conditions. Research use only.",
      "If you are building a bibliography, two PMIDs are the list this profile stands behind. Adding papers you have not opened will make the profile look broader than the check you performed. A short, opened list is the standard used across these notes. The documents library is still the only place a purity figure for a ResearchPX lot should be copied from.",
    ],
  },
  "glow-vs-klow-whats-in-each-research-blend": {
    heading: "Composition in the words the catalog already uses",
    paragraphs: [
      "GLOW, on its listing, is GHK-Cu together with BPC-157 and TB-500, and the 70 mg label is the combined mass of those three. KLOW, on its listing, is those three plus KPV, and the 80 mg label is the total blend weight. The difference in the named set is KPV, which has its own listing as the tripeptide lysine-proline-valine. The difference in the labeled number is 70 mg combined versus 80 mg total. Neither number is a per-component table. If you need each component's mass, the catalog does not publish it, and this note will not invent it.",
      "Identity of a component is not identity of the blend. The Pickart and Thaler paper is about the tripeptide, not about GLOW. The Sikiric survey is about BPC-157, not about KLOW. Low and Goldstein is about thymosin beta-4 chemistry, not about either blend. Cite those papers only for the component they actually discuss, and say that you are doing so. A blend certificate, if posted, has to name the blend and the size. A certificate for a single component does not document the other components in the vial.",
      "Keep the two product pages as the composition record. This note is a reading of those pages plus the component literature already cited. It is not a new specification. Research use only. When a later catalog edit changes a listed component or a labeled mass, the listing wins, and this paragraph should be reread against it before anyone quotes the numbers again.",
    ],
  },
};
