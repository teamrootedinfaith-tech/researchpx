import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts07: BlogPost[] = [
  post({
    slug: "what-is-ghk-cu",
    title: "What Is GHK-Cu? Structure, Copper Binding, and the Published Literature",
    description: "GHK-Cu is the copper complex of the tripeptide glycyl-histidyl-lysine. This note covers structure and what the cited papers actually studied.",
    referenceIds: ["pickart-1973", "pickart-2015"],
    related: [{ href: "/products/ghk-cu/", label: "GHK-Cu in the ResearchPX catalog" }],
    sections: [
      {
        heading: "The molecule named on the catalog",
        paragraphs: [
          "The ResearchPX [GHK-Cu listing](/products/ghk-cu/) describes a copper peptide complex: the tripeptide glycyl-histidyl-lysine associated with copper. The labeled mass on that page refers to the complex. The two catalog options are a 50 mg vial and a two-vial pack of the same 50 mg presentation. This note does not add a specification the listing does not print.",
          "Glycyl-histidyl-lysine is three amino acids in that order. In the copper complex, the peptide is discussed in the literature as a ligand for copper. The 1973 paper by Pickart and Thaler in Nature New Biology is an early report of a serum tripeptide studied with liver cells in culture. It is a cell-culture paper from that date. It is not a description of a finished product, and this site does not treat it as one.",
        ],
      },
      {
        heading: "What the 1973 report examined",
        paragraphs: [
          "The Pickart and Thaler report, PMID 4348406, examined a tripeptide isolated from human serum and its effects on liver cells maintained in culture, including neoplastic liver cells in that experimental system. The paper's subject is cultured cells. Summarizing it here is a description of that experimental system. It is not a statement about people, and it is not an instruction for any laboratory procedure with the solid in a modern vial.",
          "Later commentary, including the 2015 open review by Pickart, Vasquez-Soltero, and Margolina in BioMed Research International, PMID 26236730, discusses the same tripeptide across a body of published experiments. A review collects papers. It does not convert those papers into a catalog specification. Where the review discusses experimental models, those models remain the models in the papers.",
        ],
      },
      {
        heading: "Copper binding is a chemical statement",
        paragraphs: [
          "Calling the material GHK-Cu asserts that copper is part of the complex being named, as distinct from the metal-free tripeptide. The catalog says the labeled mass refers to the complex. A certificate, when one is posted for a given size and lot, is the place to read what the supplier's laboratory printed about identity and purity. The documents library rule still applies: the PDF has to match the vial.",
          "Copper binding in a research description is not a purity figure. An HPLC area percent, if printed, remains an HPLC area percent. The structure note and the chromatographic note answer different questions. Both can be true on the same lot only when both are actually reported.",
        ],
      },
      {
        heading: "What this page will not add",
        paragraphs: [
          "This page does not assign a use, a concentration, or a schedule. It does not compare GHK-Cu with unrelated peptides except to point at the separate note that distinguishes it from the alanyl analog discussed in the copper-peptide literature. It does not claim that a vial matches the serum fraction isolated in 1973. A synthetic solid and a serum isolate are different preparations. The shared subject is the tripeptide sequence and its copper complex as named in the papers and on the listing.",
          "Research use only applies. The material is not offered for human or veterinary use. Nothing in the 1973 cell-culture paper or the 2015 review is reprinted here as a promise about a vial.",
        ],
      },
      {
        heading: "Where to read the listing and the papers",
        paragraphs: [
          "Read the catalog page for the mass, the pack, and the words ResearchPX actually prints. Read a posted certificate, if the size you have has one, for the lot-matched analytical result. Read the two cited papers for the experimental literature they contain, using the PubMed records linked in the reference list.",
          "That division of labor is deliberate. The blog explains the name. The certificate reports a lot. The papers report the experiments their authors ran.",
        ],
      },
    ],
  }),
  post({
    slug: "copper-peptides-in-research-ghk-cu-vs-ahk-cu",
    title: "Copper Peptides in Research: GHK-Cu vs AHK-Cu",
    description: "GHK-Cu and AHK-Cu are different tripeptide copper complexes. ResearchPX lists GHK-Cu. AHK-Cu is not a catalog product and is not linked as one.",
    referenceIds: ["pickart-1973", "pickart-2015"],
    related: [{ href: "/products/ghk-cu/", label: "GHK-Cu in the ResearchPX catalog" }],
    sections: [
      {
        heading: "Two sequences, not one product",
        paragraphs: [
          "GHK is glycyl-histidyl-lysine. AHK is alanyl-histidyl-lysine. The first residue differs: glycine versus alanine. The copper complexes, GHK-Cu and AHK-Cu, are therefore different molecules. They are discussed together in copper-peptide commentary because both are short histidine-containing tripeptides that can coordinate copper. Similarity of topic is not identity of substance.",
          "ResearchPX sells a [GHK-Cu listing](/products/ghk-cu/). It does not list AHK-Cu. This note does not link an AHK-Cu product, because there is no AHK-Cu product page on this site. Any description of AHK-Cu here is about the published name of a different tripeptide, not about a vial we ship.",
        ],
      },
      {
        heading: "What the GHK literature is tied to",
        paragraphs: [
          "The 1973 Pickart and Thaler paper, PMID 4348406, is about the glycyl tripeptide studied in liver cell culture. It is not a paper about the alanyl analog. The 2015 review, PMID 26236730, is a GHK-centered commentary on published experiments. When that literature mentions related sequences, those mentions do not move AHK-Cu onto the ResearchPX catalog.",
          "A reader comparing the two names should write the sequences out. Glycine is not alanine. A certificate for GHK-Cu, when posted, names the material that was tested. It cannot be reread as an AHK-Cu report by changing the first residue in your notes.",
        ],
      },
      {
        heading: "What a fair comparison includes",
        paragraphs: [
          "A fair comparison says: both names refer to copper complexes of histidine-containing tripeptides; the N-terminal residue differs; only GHK-Cu is listed here; analytical results for a GHK-Cu lot are whatever the matching certificate prints. A fair comparison does not invent a head-to-head experiment the cited papers did not run, and it does not assign either complex a use.",
          "Purity, lot match, and net content are the same reading problems as for any other peptide on the site. They are not solved by the fact that two sequences look related. The documents library remains the place to see whether a given GHK-Cu size has a posted supplier certificate.",
        ],
      },
      {
        heading: "Catalog boundaries",
        paragraphs: [
          "If a secondary source uses copper peptide as a single bucket, this page declines that bucket. The catalog page names GHK-Cu and the mass of the complex. AHK-Cu stays outside the internal links. Linking only what we sell is the rule for this comparison.",
          "Research use only applies to the GHK-Cu listing. It also limits how this note should be quoted. The note is an identification of two names in the literature, plus a pointer to the one name we actually list.",
        ],
      },
      {
        heading: "A two-line distinction to keep",
        paragraphs: [
          "GHK-Cu: glycyl-histidyl-lysine copper complex, listed, certificate only if posted for that size and lot. AHK-Cu: alanyl-histidyl-lysine copper complex, not listed, not linked. The 1973 and 2015 citations are GHK papers. They are not AHK-Cu specifications.",
          "That is the comparison. It does not need a ranking, and it does not need a procedure.",
        ],
      },
    ],
  }),
  post({
    slug: "semax-sequence-origin-and-the-research-record",
    title: "Semax: Sequence, Origin, and the Research Record",
    description: "Semax is a synthetic seven-amino-acid peptide related to an ACTH fragment. The catalog states that. The cited paper studied rats.",
    referenceIds: ["dolotov-2006"],
    related: [{ href: "/products/semax/", label: "Semax in the ResearchPX catalog" }],
    sections: [
      {
        heading: "What the catalog states",
        paragraphs: [
          "The ResearchPX [Semax listing](/products/semax/) calls Semax a synthetic seven-amino-acid peptide derived from an ACTH fragment, supplied as a lyophilized solid in a 30 mg presentation. Those are the listing's words. This note does not add a second mass or a second sequence claim beyond what the cited paper's identity of the analog allows.",
          "Dolotov and colleagues, Brain Research, 2006, PMID 16996037, describe Semax as an analog of ACTH 4–10 and report experiments on gene expression in the rat hippocampus. The paper is a rat study. Describing it here is a description of that study. It is not a statement about people, and it is not a reason to treat the 30 mg solid as anything other than a research material.",
        ],
      },
      {
        heading: "Sequence, as the analog is identified",
        paragraphs: [
          "ACTH 4–10 is a fragment of adrenocorticotropic hormone. Semax, as identified in that literature, is discussed as that fragment's N-terminal portion extended with a Pro-Gly-Pro tripeptide, giving seven residues. The catalog's phrase seven-amino-acid peptide is consistent with that count. A certificate for a given lot, if posted, is still required before anyone treats a vial as analytically matched to a sequence on paper.",
          "The origin story in the research record is chemical: a synthetic analog related to an ACTH fragment, studied in laboratory models. This page stops at that origin. It does not retell experimental endpoints as if they were properties of a catalog vial.",
        ],
      },
      {
        heading: "What the 2006 paper examined",
        paragraphs: [
          "The Dolotov paper reports measurements of BDNF and trkB expression in rat hippocampal tissue under the conditions the authors used. Those are molecular measurements in rats. They are not catalog specifications. They do not appear on a ResearchPX certificate unless a certificate prints them, which these certificates do not. Quoting the paper is not the same thing as printing its result onto a lot.",
          "No other Semax paper is cited here, because this note keeps to a reference we are willing to point at by PMID. The absence of a long bibliography is intentional. A shorter, checkable list is better than a longer list of half-remembered citations.",
        ],
      },
      {
        heading: "Lot, solid, and certificate",
        paragraphs: [
          "Semax on this site is a lyophilized research solid. Storage and document questions are the same as for other lyophilized listings: read the label, match any posted certificate on the documents library to compound, size, and lot, and do not move a result across lots. The listing page is where the 30 mg presentation is named.",
          "Research use only applies. The rat study remains a rat study. Nothing on this page is a procedure.",
        ],
      },
      {
        heading: "A boundary with the next note",
        paragraphs: [
          "Semax is compared with Selank in a separate note, because both are short synthetic peptides with different origins, one ACTH-related and one tuftsin-related. That comparison is structural and bibliographic. It is not a combination, and it is not a ranking of effects.",
          "Read the catalog for the vial. Read PMID 16996037 for the rat experiment it reports. Keep those documents in separate folders in your notes.",
        ],
      },
    ],
  }),
  post({
    slug: "selank-vs-semax-a-research-comparison",
    title: "Selank vs Semax: A Research Comparison",
    description: "Selank and Semax are different short synthetic peptides. One is listed as a tuftsin analogue. The other is listed as ACTH-derived.",
    referenceIds: ["najjar-1970", "dolotov-2006"],
    related: [
      { href: "/products/selank/", label: "Selank in the ResearchPX catalog" },
      { href: "/products/semax/", label: "Semax in the ResearchPX catalog" },
    ],
    sections: [
      {
        heading: "Different origins",
        paragraphs: [
          "The ResearchPX [Selank listing](/products/selank/) calls Selank a synthetic seven-amino-acid analogue of tuftsin, in a 5 mg vial. The [Semax listing](/products/semax/) calls Semax a synthetic seven-amino-acid peptide derived from an ACTH fragment, in a 30 mg presentation. Both listings say seven amino acids. The parent molecules named on the pages are not the same. Tuftsin and ACTH are different peptides.",
          "Najjar and Nishioka, Nature, 1970, PMID 5536588, reported tuftsin as a natural tetrapeptide. Selank is described on our catalog as an analogue of that family, not as tuftsin itself. Dolotov and colleagues, Brain Research, 2006, PMID 16996037, identify Semax as an ACTH 4–10 analog in a rat study. Those two papers are about different subjects. Putting them in one note is a comparison of origins, not a claim that the experiments were interchangeable.",
        ],
      },
      {
        heading: "What the catalog masses say",
        paragraphs: [
          "Selank is listed at 5 mg per vial. Semax is listed at 30 mg per vial. Those are labeled fills, not a statement that one molecule is more potent, and not a content assay. Net peptide content, if it is not printed on a certificate, is not known from the fill weight. The note on content versus chromatographic purity explains why.",
          "Each peptide still needs its own lot match. A Selank certificate does not document a Semax vial. The documents library posts certificates by compound and size. Use the file that names the compound on the vial.",
        ],
      },
      {
        heading: "What this comparison refuses",
        paragraphs: [
          "This comparison does not combine the two peptides, does not suggest they belong in one experiment, and does not rank them. The papers examined different questions: a 1970 report of a serum tetrapeptide, and a 2006 report of gene-expression measurements in rat hippocampus for an ACTH analog. Neither paper is a specification sheet for the solids we list.",
          "Research use only applies to both listings. The comparison is not a use, and it is not legal or medical guidance. It is a way to keep two similar-length names from being treated as one item.",
        ],
      },
      {
        heading: "A table you can copy",
        paragraphs: [
          "Row one: Selank, catalog language tuftsin analogue, 5 mg vial, tuftsin background cited to Najjar 1970. Row two: Semax, catalog language ACTH-derived, 30 mg presentation, analog background cited to Dolotov 2006. Column for analytical results: only what a matched certificate prints, which may be blank if no certificate is posted for that size.",
          "If a later paper is needed, add it only when you have checked the PMID yourself. This note stops at the two records above so the citations stay ones we are willing to stand behind.",
        ],
      },
      {
        heading: "Where the listings live",
        paragraphs: [
          "Use the two product links above for the words and the masses ResearchPX prints. Use the documents library for PDFs. Use the papers for the experiments they contain. Do not merge the three into a single claim about either solid.",
          "Seven residues is a count, not a shared identity. The parent sequences named on the catalog pages are the distinction that matters.",
        ],
      },
    ],
  }),
];
