/**
 * Public identifiers and literature notes for product pages.
 * Numbers and sequences are copied from the cited record.
 * Papers are described as papers. They are not lot results.
 */

export type Citation = {
  title: string;
  journal: string;
  year: string;
  pmid: string;
  doi?: string;
};

export type ChemRow = {
  label: string;
  value: string;
  href?: string;
};

export type ProductFacts = {
  /** Longer identity text for the dossier. Not a benefit claim. */
  overview: string;
  appearance: string;
  chemistry: ChemRow[];
  researchLead: string;
  citations: Citation[];
  faqs: { q: string; a: string }[];
};

const pub = (cid: number) => `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`;
const pmid = (id: string) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;

function cite(c: Citation): Citation {
  return c;
}

export const facts: Record<string, ProductFacts> = {
  "ghk-cu": {
    overview:
      "GHK-Cu is the copper complex of the tripeptide glycyl-histidyl-lysine. PubChem lists the free peptide and a copper complex (prezatide copper) as separate records. The catalog label mass refers to the complex. The salt form inside a given vial is not published.",
    appearance: "The catalog illustration shows a violet lyophilized solid in a capped vial. It is an illustration, not a photograph of a released lot.",
    chemistry: [
      { label: "Peptide sequence", value: "H-Gly-His-Lys-OH", href: pub(73587) },
      { label: "Free peptide formula", value: "C14H24N6O4", href: pub(73587) },
      { label: "Free peptide molecular weight", value: "340.38 (PubChem CID 73587)" },
      { label: "Free peptide CAS", value: "49557-75-7" },
      { label: "Copper complex", value: "Prezatide copper, C14H23CuN6O4+", href: pub(71587328) },
      { label: "Complex molecular weight", value: "402.92 (PubChem CID 71587328)" },
      { label: "Complex CAS", value: "89030-95-5" },
    ],
    researchLead:
      "A 2015 review discusses laboratory experiments on the tripeptide GHK. This page does not adopt that review’s conclusions, and it does not report a result for this vial.",
    citations: [
      cite({
        title: "GHK Peptide as a Natural Modulator of Multiple Cellular Pathways in Skin Regeneration.",
        journal: "BioMed Research International",
        year: "2015",
        pmid: "26236730",
        doi: "10.1155/2015/648108",
      }),
    ],
    faqs: [
      {
        q: "Does 50 mg mean 50 mg of the peptide or of the copper complex?",
        a: "The catalog states that the labeled mass refers to the complex. It does not publish a separate copper-to-peptide ratio for the lot.",
      },
    ],
  },
  "bpc-157": {
    overview:
      "BPC-157 is a 15-residue synthetic peptide. PubChem gives the sequence GEPPPGKPADDAGLV and the formula C62H98N16O22. A 2025 review uses the name Body Protection Compound for this sequence. Outcome claims from that review are not repeated here.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Gly-Glu-Pro-Pro-Pro-Gly-Lys-Pro-Ala-Asp-Asp-Ala-Gly-Leu-Val-OH", href: pub(9941957) },
      { label: "One-letter sequence", value: "GEPPPGKPADDAGLV" },
      { label: "Formula", value: "C62H98N16O22" },
      { label: "Molecular weight", value: "1419.5 (PubChem CID 9941957)" },
      { label: "CAS", value: "137525-51-0" },
    ],
    researchLead:
      "A 2025 review surveys preclinical papers on this 15-residue peptide. Those experiments are not results for this catalog vial, and this page does not restate them as effects.",
    citations: [
      cite({
        title: "Multifunctionality and Possible Medical Application of the BPC 157 Peptide-Literature and Patent Review.",
        journal: "Pharmaceuticals",
        year: "2025",
        pmid: "40005999",
      }),
    ],
    faqs: [
      {
        q: "Do the 5 mg and 10 mg vials contain different compounds?",
        a: "No. Both sizes list BPC-157. They differ in labeled mass per vial.",
      },
    ],
  },
  "mots-c": {
    overview:
      "MOTS-c is a 16-amino-acid peptide. A 2015 Cell Metabolism paper reported it as encoded by a short open reading frame in the mitochondrial 12S rRNA. The sequence on that record matches the PubChem line notation below.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Met-Arg-Trp-Gln-Glu-Met-Gly-Tyr-Ile-Phe-Tyr-Pro-Arg-Lys-Leu-Arg-OH", href: pub(146675088) },
      { label: "One-letter sequence", value: "MRWQEMGYIFYPRKLR" },
      { label: "Formula", value: "C101H152N28O22S2" },
      { label: "Molecular weight", value: "2174.6 (PubChem CID 146675088)" },
      { label: "CAS", value: "1627580-64-6" },
    ],
    researchLead:
      "The 2015 paper identifies the peptide and reports metabolic experiments in laboratory models. Those findings are the paper’s. They are not a test of this vial, and outcome language from the paper is not repeated here.",
    citations: [
      cite({
        title: "The mitochondrial-derived peptide MOTS-c promotes metabolic homeostasis and reduces obesity and insulin resistance.",
        journal: "Cell Metabolism",
        year: "2015",
        pmid: "25738459",
        doi: "10.1016/j.cmet.2015.02.009",
      }),
    ],
    faqs: [
      {
        q: "How long is the chain?",
        a: "Sixteen residues, as listed by PubChem CID 146675088 and described in the 2015 Cell Metabolism paper.",
      },
    ],
  },
  "aod-9604": {
    overview:
      "AOD-9604 is a synthetic fragment analogue. PubChem lists a 16-residue sequence with a disulfide between the two cysteine residues, formula C78H123N23O23S2. The catalog describes it as modeled on a C-terminal region of human growth hormone.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Tyr-Leu-Arg-Ile-Val-Gln-Cys-Arg-Ser-Val-Glu-Gly-Ser-Cys-Gly-Phe-OH, disulfide between the cysteines", href: pub(71300630) },
      { label: "Formula", value: "C78H123N23O23S2" },
      { label: "Molecular weight", value: "1815.1 (PubChem CID 71300630)" },
      { label: "CAS", value: "221231-10-3" },
    ],
    researchLead:
      "A 2004 review identifies AOD-9604 as a fragment analogue in a development program. This page does not restate that program’s aims or any measured outcome.",
    citations: [
      cite({
        title: "AOD-9604 Metabolic.",
        journal: "Current Opinion in Investigational Drugs",
        year: "2004",
        pmid: "15134286",
      }),
    ],
    faqs: [
      {
        q: "Is the disulfide part of the PubChem record?",
        a: "Yes. The biologic line notation marks the two cysteine residues as paired.",
      },
    ],
  },
  "bacteriostatic-water": {
    overview:
      "This listing is a laboratory diluent. The catalog names two components: water and benzyl alcohol as a preservative. It does not publish the benzyl alcohol concentration, a sterility assay, or a pharmacopeia monograph for the lot.",
    appearance: "The catalog illustration shows a clear liquid in a capped vial.",
    chemistry: [
      { label: "Named components", value: "Water and benzyl alcohol" },
      { label: "Benzyl alcohol formula", value: "C7H8O", href: pub(244) },
      { label: "Benzyl alcohol molecular weight", value: "108.14 (PubChem CID 244)" },
      { label: "Benzyl alcohol CAS", value: "100-51-6" },
      { label: "Preservative concentration", value: "Not published for this listing" },
    ],
    researchLead:
      "Benzyl alcohol is a published small-molecule preservative. The citation below is the PubChem record for that chemical, not an assay of this vial.",
    citations: [],
    faqs: [
      {
        q: "Is this a peptide?",
        a: "No. It is the supplies listing: a liquid diluent of water and benzyl alcohol.",
      },
      {
        q: "Does the catalog specify how much of this diluent to add to a peptide vial?",
        a: "No. No reconstitution volume is published for any peptide in this catalog.",
      },
    ],
  },
  cagrilitide: {
    overview:
      "The supplier lists this compound as Cagrilitide (C-AMYLIN). PubChem’s record for cagrilintide is the public match used here: formula C194H312N54O59S2, CAS 1415456-99-3. A partial sequence string on that record was not complete enough to reprint.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Public name used for the record", value: "Cagrilintide", href: pub(171397054) },
      { label: "Formula", value: "C194H312N54O59S2" },
      { label: "Molecular weight", value: "4409 (PubChem CID 171397054)" },
      { label: "CAS", value: "1415456-99-3" },
      { label: "Sequence", value: "Not reprinted. The PubChem line notation captured for this build was incomplete." },
    ],
    researchLead:
      "A 2024 review describes cagrilintide as a long-acting amylin analog. Treatment outcomes in that review are not repeated here.",
    citations: [
      cite({
        title: "Cagrilintide: A Long-Acting Amylin Analog for the Treatment of Obesity.",
        journal: "Cardiology in Review",
        year: "2024",
        pmid: "36883831",
        doi: "10.1097/CRD.0000000000000513",
      }),
    ],
    faqs: [
      {
        q: "Is this the same vial as the Cagri/Sema blend?",
        a: "No. This listing is the single compound. The blend is a separate catalog entry.",
      },
    ],
  },
  "cjc-1295-with-dac": {
    overview:
      "PubChem describes CJC-1295 as a maleimido derivative of hGRF(1–29). That maleimide modification is the drug-affinity-complex form named in this listing. The record does not include a simple residue string, so no sequence is printed.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "PubChem description", value: "A maleimido derivative of hGRF(1–29)", href: pub(91971820) },
      { label: "Formula", value: "C165H269N47O46" },
      { label: "Molecular weight", value: "3647.2 (PubChem CID 91971820)" },
      { label: "CAS", value: "446262-90-4" },
    ],
    researchLead:
      "A 2006 clinical research paper describes CJC-1295 as a long-acting analog of growth hormone-releasing hormone and reports hormone measurements in adult volunteers. That paper is not a use instruction, and its measurements are not results for this vial.",
    citations: [
      cite({
        title: "Prolonged stimulation of growth hormone (GH) and insulin-like growth factor I secretion by CJC-1295, a long-acting analog of GH-releasing hormone, in healthy adults.",
        journal: "The Journal of Clinical Endocrinology & Metabolism",
        year: "2006",
        pmid: "16352683",
        doi: "10.1210/jc.2005-1536",
      }),
    ],
    faqs: [
      {
        q: "Is this the no-DAC form?",
        a: "No. This listing is CJC-1295 with DAC. The no-DAC peptide has its own catalog page, and it is also one half of the ipamorelin blend.",
      },
    ],
  },
  "cjc-1295-no-dac": {
    overview:
      "This listing is CJC-1295 without the drug-affinity complex. The supplier certificate names it CJC-1295 (no DAC), and the catalog describes that form as modified GRF (1–29). PubChem’s CJC-1295 record is the maleimido derivative, so its formula and CAS are not used here.",
    appearance: "A ResearchPX catalog illustration, not a photograph of the released lot. It names the compound and the 5 mg size and does not print a lot number.",
    chemistry: [
      { label: "Form named on the certificate", value: "CJC-1295 (no DAC), peptide, labeled 5.0 mg" },
      { label: "Formula, sequence, and CAS", value: "Not listed. The DAC PubChem record was not reused for this form." },
    ],
    researchLead:
      "The 2006 paper on CJC-1295 describes the long-acting, DAC-linked analog. It is not cited here, because that is a different listing. Identity for this vial is the supplier certificate.",
    citations: [],
    faqs: [
      {
        q: "How is this different from the ipamorelin blend?",
        a: "This vial is the no-DAC peptide alone, labeled 5 mg. The blend is 5 mg of this peptide plus 5 mg of ipamorelin.",
      },
      {
        q: "Why is there no price?",
        a: "The supplier catalog did not list a retail or wholesale price for this single vial. ResearchPX has not set one. Use Ask about price until the owner confirms it.",
      },
    ],
  },
  dsip: {
    overview:
      "DSIP is the nine-residue peptide tryptophan-alanine-glycine-glycine-aspartate-alanine-serine-glycine-glutamate. PubChem also lists the name emideltide for this record.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Trp-Ala-Gly-Gly-Asp-Ala-Ser-Gly-Glu-OH", href: pub(68816) },
      { label: "One-letter sequence", value: "WAGGDASGE" },
      { label: "Formula", value: "C35H48N10O15" },
      { label: "Molecular weight", value: "848.8 (PubChem CID 68816)" },
      { label: "CAS", value: "62568-57-4" },
    ],
    researchLead:
      "A 2006 review in the Journal of Neurochemistry surveys the published work on this nonapeptide. This page does not restate the review’s conclusions.",
    citations: [
      cite({
        title: "Delta sleep-inducing peptide (DSIP): a still unresolved riddle.",
        journal: "Journal of Neurochemistry",
        year: "2006",
        pmid: "16539679",
        doi: "10.1111/j.1471-4159.2006.03693.x",
      }),
    ],
    faqs: [
      {
        q: "What does the name expand to?",
        a: "Delta sleep-inducing peptide. The name is historical. It is not a description of an effect of this vial.",
      },
    ],
  },
  epithalon: {
    overview:
      "Epithalon, also spelled Epitalon, is the tetrapeptide alanyl-glutamyl-aspartyl-glycine. PubChem lists that sequence for CID 219042.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Ala-Glu-Asp-Gly-OH", href: pub(219042) },
      { label: "One-letter sequence", value: "AEDG" },
      { label: "Formula", value: "C14H22N4O9" },
      { label: "Molecular weight", value: "390.35 (PubChem CID 219042)" },
      { label: "CAS", value: "307297-39-8" },
    ],
    researchLead:
      "The identity used here is the PubChem record. A separate literature summary was not attached because the recent papers retrieved for this name were framed as therapeutic claims, and those claims are not repeated.",
    citations: [],
    faqs: [
      {
        q: "Is Epitalon a different compound?",
        a: "The catalog treats Epitalon as another spelling of this tetrapeptide. The PubChem record used here is titled Epitalon.",
      },
    ],
  },
  "igf1-lr3": {
    overview:
      "IGF1-LR3 is the catalog name for long R3 IGF-1, an extended analogue of IGF-1. A 2003 Endocrinology paper studies an analogue it names long[Arg3] insulin-like growth factor (LR3IGF-I). A residue-by-residue sequence and a molecular formula were not taken from a primary record in this build, so they are omitted.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Class", value: "Extended IGF-1 analogue, as named in the catalog and in the cited paper" },
      { label: "Sequence and formula", value: "Not listed. A complete public sequence record was not attached." },
    ],
    researchLead:
      "The citation establishes the name of the analogue in the research literature. Delivery results from that paper are not repeated.",
    citations: [
      cite({
        title: "Preferential intestinal delivery of long[Arg3] insulin-like growth factor (LR3IGF-I) over IGF-I in preweaning and adult rats.",
        journal: "Endocrinology",
        year: "2003",
        pmid: "12697696",
        doi: "10.1210/en.2002-220643",
      }),
    ],
    faqs: [
      {
        q: "Why is there no sequence on this page?",
        a: "The sequence was not copied from a record that was opened for this build. Leaving it off avoids an unverified string.",
      },
    ],
  },
  ipamorelin: {
    overview:
      "Ipamorelin is a pentapeptide. Both PubChem and a 1998 European Journal of Endocrinology paper give the sequence Aib-His-D-2-Nal-D-Phe-Lys-NH2. The paper measured growth-hormone release from primary rat pituitary cells. That measurement is not a result for this vial.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Aib-His-D-2-Nal-D-Phe-Lys-NH2", href: pub(9831659) },
      { label: "Formula", value: "C38H49N9O5" },
      { label: "Molecular weight", value: "711.9 (PubChem CID 9831659)" },
      { label: "CAS", value: "170851-70-4" },
    ],
    researchLead:
      "The 1998 paper is a pharmacology description of the pentapeptide, including in-vitro hormone release from rat pituitary cells. It is cited for identity and for the kind of experiment, not as a claim about this vial.",
    citations: [
      cite({
        title: "Ipamorelin, the first selective growth hormone secretagogue.",
        journal: "European Journal of Endocrinology",
        year: "1998",
        pmid: "9849822",
      }),
    ],
    faqs: [
      {
        q: "Is this the same material as the CJC-1295 / ipamorelin blend?",
        a: "No. This vial lists ipamorelin alone. The blend is a separate entry.",
      },
    ],
  },
  kpv: {
    overview:
      "KPV is the tripeptide lysyl-prolyl-valine. PubChem lists it as alpha-MSH (11–13), the C-terminal tripeptide of alpha-melanocyte-stimulating hormone. A 2017 Molecular Therapy paper uses the same three-letter name.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "Lys-Pro-Val", href: pub(125672) },
      { label: "Formula", value: "C16H30N4O4" },
      { label: "Molecular weight", value: "342.43 (PubChem CID 125672)" },
      { label: "CAS", value: "67727-97-3" },
    ],
    researchLead:
      "The 2017 paper studied a nanoparticle formulation of this tripeptide in a mouse colitis model and reported measurements of inflammatory responses. Those measurements are not results for this vial, and they are not restated as an effect.",
    citations: [
      cite({
        title: "Orally Targeted Delivery of Tripeptide KPV via Hyaluronic Acid-Functionalized Nanoparticles Efficiently Alleviates Ulcerative Colitis.",
        journal: "Molecular Therapy",
        year: "2017",
        pmid: "28143741",
        doi: "10.1016/j.ymthe.2016.11.020",
      }),
    ],
    faqs: [
      {
        q: "Where does the three-letter name come from?",
        a: "Lysine, proline, and valine. PubChem also indexes the sequence as alpha-MSH residues 11–13.",
      },
    ],
  },
  "melanotan-2": {
    overview:
      "Melanotan II is a cyclic heptapeptide. PubChem gives an acetylated sequence with a lactam bridge between the aspartate and lysine side chains, and a C-terminal amide. The one-letter string alone does not show that bridge, so the bridged notation is the one printed here.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "Ac-Nle-cyclo[Asp-His-D-Phe-Arg-Trp-Lys]-NH2", href: pub(92432) },
      { label: "Formula", value: "C50H69N15O9" },
      { label: "Molecular weight", value: "1024.2 (PubChem CID 92432)" },
      { label: "CAS", value: "121062-08-6" },
    ],
    researchLead:
      "Identity is taken from the PubChem record. A paper retrieved for this name was about radiolabeled melanocortin analogues rather than this exact catalog solid, so it was not used.",
    citations: [],
    faqs: [
      {
        q: "How is this different from PT-141 on the chemistry record?",
        a: "PubChem shows the same lactam cycle for both, with melanotan II as the C-terminal amide and bremelanotide (PT-141) as the C-terminal acid. Confirm the distinction on the two PubChem records linked from these pages.",
      },
    ],
  },
  "nad-plus": {
    overview:
      "NAD+ is the oxidized form of nicotinamide adenine dinucleotide, a dinucleotide coenzyme rather than a peptide. PubChem CID 5892 is the record used for the formula and CAS. There is no amino-acid sequence.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Formula", value: "C21H27N7O14P2", href: pub(5892) },
      { label: "Molecular weight", value: "663.4 (PubChem CID 5892)" },
      { label: "CAS", value: "53-84-9" },
      { label: "Sequence", value: "None. This listing is a coenzyme, not a peptide." },
    ],
    researchLead:
      "A 2016 Science paper discusses the ratio of oxidized NAD+ to NADH in mitochondrial electron transport experiments. It is cited for that chemical role, not as a result for this vial.",
    citations: [
      cite({
        title: "Complementation of mitochondrial electron transport chain by manipulation of the NAD+/NADH ratio.",
        journal: "Science",
        year: "2016",
        pmid: "27124460",
        doi: "10.1126/science.aad4017",
      }),
    ],
    faqs: [
      {
        q: "Why is there no peptide sequence?",
        a: "NAD+ is not a peptide. The plus sign denotes the oxidized coenzyme.",
      },
    ],
  },
  oxytocin: {
    overview:
      "Oxytocin is a nine-residue peptide with a disulfide between the two cysteine residues and a C-terminal amide. That structure is the PubChem biologic line notation for CID 439302. A 2001 review surveys the receptor system for this peptide.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Cys-Tyr-Ile-Gln-Asn-Cys-Pro-Leu-Gly-NH2, disulfide between the cysteines", href: pub(439302) },
      { label: "Formula", value: "C43H66N12O12S2" },
      { label: "Molecular weight", value: "1007.2 (PubChem CID 439302)" },
      { label: "CAS", value: "50-56-6" },
    ],
    researchLead:
      "The review describes where the peptide is produced and how the receptor system is organized. It is not a use instruction, and it is not a result for this vial.",
    citations: [
      cite({
        title: "The oxytocin receptor system: structure, function, and regulation.",
        journal: "Physiological Reviews",
        year: "2001",
        pmid: "11274341",
      }),
    ],
    faqs: [
      {
        q: "Are the two cysteines bonded?",
        a: "On the PubChem record, yes. The line notation pairs them. The lot assay that would confirm the bond in this vial is not on file.",
      },
    ],
  },
  "pt-141": {
    overview:
      "PT-141 is the catalog name for bremelanotide. PubChem shows an acetylated, lactam-bridged sequence that matches melanotan II except at the C-terminus, which is the free acid rather than the amide.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "Ac-Nle-cyclo[Asp-His-D-Phe-Arg-Trp-Lys]-OH", href: pub(9941379) },
      { label: "Formula", value: "C50H68N14O10" },
      { label: "Molecular weight", value: "1025.2 (PubChem CID 9941379)" },
      { label: "CAS", value: "189691-06-3" },
    ],
    researchLead:
      "Identity is taken from the PubChem record for bremelanotide. Papers retrieved under this name were clinical reviews of human sexual function, and those reviews are not cited here.",
    citations: [],
    faqs: [
      {
        q: "Why is the research list empty?",
        a: "The papers returned for this name were human-use reviews. They were left off so the page would not repeat those claims.",
      },
    ],
  },
  retatrutide: {
    overview:
      "Retatrutide is a single peptide. A 2023 New England Journal of Medicine paper identifies it as LY3437943 and as an agonist of the GIP, GLP-1, and glucagon receptors. A PubChem formula, CAS, and residue sequence were not returned for this name, so they are omitted.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Code used in the cited paper", value: "LY3437943" },
      { label: "Receptors named in that paper", value: "GIP, GLP-1, and glucagon" },
      { label: "Formula, CAS, and sequence", value: "Not listed. No PubChem record was returned for this name during this build." },
    ],
    researchLead:
      "The paper is a phase 2 trial. This page uses it only to identify the receptors named in the abstract. Dose, safety, and efficacy figures are not repeated.",
    citations: [
      cite({
        title: "Triple–Hormone-Receptor Agonist Retatrutide for Obesity — A Phase 2 Trial.",
        journal: "The New England Journal of Medicine",
        year: "2023",
        pmid: "37366315",
        doi: "10.1056/NEJMoa2301972",
      }),
    ],
    faqs: [
      {
        q: "Do the 10 mg and 30 mg vials differ in compound?",
        a: "No. Both list retatrutide. They differ in labeled mass per vial.",
      },
    ],
  },
  selank: {
    overview:
      "Selank is the heptapeptide threonyl-lysyl-prolyl-arginyl-prolyl-glycyl-proline. PubChem CID 11765600 gives that sequence. A 2020 paper measured resting-state functional connectivity by fMRI in 52 healthy adults after Selank and, separately, Semax. Those measurements are not results for this vial.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Thr-Lys-Pro-Arg-Pro-Gly-Pro-OH", href: pub(11765600) },
      { label: "One-letter sequence", value: "TKPRPGP" },
      { label: "Formula", value: "C33H57N11O9" },
      { label: "Molecular weight", value: "751.9 (PubChem CID 11765600)" },
      { label: "CAS", value: "129954-34-3" },
    ],
    researchLead:
      "The fMRI paper is cited because it studied this peptide in a defined experiment. Effect labels used by the authors are not adopted as descriptions of this vial.",
    citations: [
      cite({
        title: "Functional Connectomic Approach to Studying Selank and Semax Effects.",
        journal: "Doklady Biological Sciences",
        year: "2020",
        pmid: "32342318",
      }),
    ],
    faqs: [
      {
        q: "Is Selank the same chain as Semax?",
        a: "No. Selank is TKPRPGP. Semax is MEHFPGP. Each has its own PubChem record.",
      },
    ],
  },
  semaglutide: {
    overview:
      "Semaglutide is a modified GLP-1 analogue. PubChem CID 56843331 gives the formula C187H291N45O59 and CAS 910463-68-2. A simple residue string was not on the biologic line-notation heading, so the sequence is omitted. A 2015 medicinal-chemistry paper describes the design of the analogue and assays of albumin binding and GLP-1 receptor potency.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Formula", value: "C187H291N45O59", href: pub(56843331) },
      { label: "Molecular weight", value: "4114 (PubChem CID 56843331)" },
      { label: "CAS", value: "910463-68-2" },
      { label: "Sequence", value: "Not listed. PubChem did not return a simple residue string for this record." },
    ],
    researchLead:
      "The 2015 paper is a discovery paper. It reports assay results from that study. Those figures are not purity or potency results for this vial, and they are not repeated here.",
    citations: [
      cite({
        title: "Discovery of the Once-Weekly Glucagon-Like Peptide-1 (GLP-1) Analogue Semaglutide.",
        journal: "Journal of Medicinal Chemistry",
        year: "2015",
        pmid: "26308095",
        doi: "10.1021/acs.jmedchem.5b00726",
      }),
    ],
    faqs: [
      {
        q: "What is G1-S?",
        a: "A supplier-style alias already used in the catalog overview for semaglutide. The public name on the PubChem record is semaglutide.",
      },
    ],
  },
  semax: {
    overview:
      "Semax is the heptapeptide methionyl-glutamyl-histidyl-phenylalanyl-prolyl-glycyl-proline. PubChem CID 9811102 gives that sequence. The same 2020 fMRI paper cited on the Selank page also studied Semax in healthy adults.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Met-Glu-His-Phe-Pro-Gly-Pro-OH", href: pub(9811102) },
      { label: "One-letter sequence", value: "MEHFPGP" },
      { label: "Formula", value: "C37H51N9O10S" },
      { label: "Molecular weight", value: "813.9 (PubChem CID 9811102)" },
      { label: "CAS", value: "80714-61-0" },
    ],
    researchLead:
      "The paper measured resting-state functional connectivity. It is not a certificate for this vial, and effect labels from the paper are not used as product claims.",
    citations: [
      cite({
        title: "Functional Connectomic Approach to Studying Selank and Semax Effects.",
        journal: "Doklady Biological Sciences",
        year: "2020",
        pmid: "32342318",
      }),
    ],
    faqs: [
      {
        q: "Is the molecular weight on some retail pages the same as PubChem?",
        a: "Not always. This page uses 813.9 from PubChem CID 9811102 rather than a retailer figure.",
      },
    ],
  },
  sermorelin: {
    overview:
      "Sermorelin is a 29-residue analogue corresponding to the first 29 amino acids of growth hormone-releasing hormone, as an amide. The catalog notes that the supplier identifies the material as the acetate salt. The PubChem formula below is for the peptide record, not a stated acetate stoichiometry.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-Tyr-Ala-Asp-Ala-Ile-Phe-Thr-Asn-Ser-Tyr-Arg-Lys-Val-Leu-Gly-Gln-Leu-Ser-Ala-Arg-Lys-Leu-Leu-Gln-Asp-Ile-Met-Ser-Arg-NH2", href: pub(16132413) },
      { label: "Formula", value: "C149H246N44O42S" },
      { label: "Molecular weight", value: "3357.9 (PubChem CID 16132413)" },
      { label: "CAS", value: "86168-78-7" },
    ],
    researchLead:
      "A 2021 review covers analytical detection of synthetic growth hormone-releasing hormone analogues, a class that includes sermorelin. It is an analytical paper, not a use instruction.",
    citations: [
      cite({
        title: "Advances in the detection of growth hormone releasing hormone synthetic analogs.",
        journal: "Drug Testing and Analysis",
        year: "2021",
        pmid: "34665524",
      }),
    ],
    faqs: [
      {
        q: "Does the molecular weight include acetate?",
        a: "The figure is the PubChem molecular weight for the sermorelin record. An acetate count for this lot is not published.",
      },
    ],
  },
  "ss-31": {
    overview:
      "SS-31 is the catalog name for elamipretide. PubChem gives a four-residue sequence: D-arginine, 2,6-dimethyltyrosine, lysine, and phenylalaninamide. That is a different chain from the 16-residue mitochondrial peptide MOTS-c.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "H-D-Arg-2,6-dimethyl-Tyr-Lys-Phe-NH2", href: pub(11764719) },
      { label: "Formula", value: "C32H49N9O5" },
      { label: "Molecular weight", value: "639.8 (PubChem CID 11764719)" },
      { label: "CAS", value: "736992-21-5" },
    ],
    researchLead:
      "A 2024 mBio paper reports skeletal-muscle mitochondrial experiments that included mitochondrial-targeted compounds. The paper is not a test of this vial, and its outcome wording is not repeated.",
    citations: [
      cite({
        title: "Skeletal muscle mitochondrial dysfunction mediated by Pseudomonas aeruginosa quorum-sensing transcription factor MvfR: reversing effects with anti-MvfR and mitochondrial-targeted compounds.",
        journal: "mBio",
        year: "2024",
        pmid: "38860823",
        doi: "10.1128/mbio.01292-24",
      }),
    ],
    faqs: [
      {
        q: "Is SS-31 the same molecule as MOTS-c?",
        a: "No. SS-31 is the four-residue elamipretide sequence above. MOTS-c is a 16-residue peptide from mitochondrial 12S rRNA.",
      },
    ],
  },
  "ta-1": {
    overview:
      "TA-1 is thymosin alpha-1, also called thymalfasin. PubChem lists a 28-residue peptide with an N-terminal acetyl group. It is a different chain from thymosin beta-4.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence", value: "Ac-Ser-Asp-Ala-Ala-Val-Asp-Thr-Ser-Ser-Glu-Ile-Thr-Thr-Lys-Asp-Leu-Lys-Glu-Lys-Lys-Glu-Val-Val-Glu-Glu-Ala-Glu-Asn-OH", href: pub(16130571) },
      { label: "Formula", value: "C129H215N33O55" },
      { label: "Molecular weight", value: "3108.3 (PubChem CID 16130571)" },
      { label: "CAS", value: "62304-98-7" },
    ],
    researchLead:
      "A 2007 historical overview traces the naming and study of thymosin alpha-1. It is cited as background on the molecule, not as a result for this vial.",
    citations: [
      cite({
        title: "Thymosin alpha1: a historical overview.",
        journal: "Annals of the New York Academy of Sciences",
        year: "2007",
        pmid: "17567941",
        doi: "10.1196/annals.1415.039",
      }),
    ],
    faqs: [
      {
        q: "Is TA-1 the same as TB-500?",
        a: "No. TA-1 is the 28-residue thymosin alpha-1 sequence. TB-500 is the catalog name tied to thymosin beta-4.",
      },
    ],
  },
  "tb-500": {
    overview:
      "The supplier identifies this listing as a 43-amino-acid thymosin beta-4 peptide. UniProt P62328, the human thymosin beta-4 record, is 44 residues and includes an N-terminal methionine; its sequence mass on that entry is 5053. The 43-residue form is the same chain without that methionine. A lot assay distinguishing those forms is not on file. The PubChem record titled Thymosin Beta 4 that uses mixed D/L residues was not used.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "UniProt entry", value: "P62328, human thymosin beta-4", href: "https://www.uniprot.org/uniprotkb/P62328" },
      { label: "UniProt sequence", value: "MSDKPDMAEIEKFDKSKLKKTETQEKNPLPSKETIEQEKQAGES" },
      { label: "UniProt length and mass", value: "44 residues, sequence mass 5053, including the N-terminal methionine" },
      { label: "Catalog description", value: "Supplier designation: 43-amino-acid thymosin beta-4, 10 mg vial" },
    ],
    researchLead:
      "A 2024 review covers expression of thymosin beta-4 during human organ development. It is an expression review, not a result for this vial.",
    citations: [
      cite({
        title: "Thymosin β(4) and β(10) Expression in Human Organs during Development: A Review.",
        journal: "Cells",
        year: "2024",
        pmid: "38994967",
      }),
    ],
    faqs: [
      {
        q: "Why do 43 and 44 both appear?",
        a: "UniProt counts the initiator methionine. The catalog’s supplier text says 43 residues, which is that chain without the methionine. The vial’s lot record is not published, so the page states both sources instead of collapsing them.",
      },
    ],
  },
  tesamorelin: {
    overview:
      "Tesamorelin is a 44-residue analogue of growth hormone-releasing factor. PubChem’s biologic line notation for CID 16137828 is the 44-letter sequence below. The catalog text also describes a hexenoyl modification. The formula on the PubChem record is the figure used here; a separate drawing of the hexenoyl group was not reprinted.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Sequence on the PubChem record", value: "YADAIFTNSYRKVLGQLSARKLLQDIMSRQQGESNQERGARARL", href: pub(16137828) },
      { label: "Formula", value: "C221H366N72O67S" },
      { label: "Molecular weight", value: "5136 (PubChem CID 16137828)" },
      { label: "CAS on that record", value: "218949-48-5" },
    ],
    researchLead:
      "A 2007 non-clinical paper describes TH9507 as a human growth hormone-releasing factor analogue. Pharmacology results from that paper are not repeated.",
    citations: [
      cite({
        title: "Non-clinical pharmacology and safety evaluation of TH9507, a human growth hormone-releasing factor analogue.",
        journal: "Basic & Clinical Pharmacology & Toxicology",
        year: "2007",
        pmid: "17214611",
        doi: "10.1111/j.1742-7843.2007.00008.x",
      }),
    ],
    faqs: [
      {
        q: "There is a second CAS on the PubChem synonym list. Why isn’t it shown?",
        a: "PubChem also lists 804475-66-9. The page shows the first CAS on the record, 218949-48-5, and does not assign the second number to a salt without a source that does so.",
      },
    ],
  },
  tirzepatide: {
    overview:
      "Tirzepatide is a single peptide the catalog describes as studied at the GIP and GLP-1 receptors. PubChem CID 166567236 gives the formula C225H348N48O68 and CAS 2023788-19-2. A simple residue string was not on the line-notation heading, so the sequence is omitted rather than reconstructed.",
    appearance: "The catalog illustration shows a white lyophilized solid in a capped vial.",
    chemistry: [
      { label: "Formula", value: "C225H348N48O68", href: pub(166567236) },
      { label: "Molecular weight", value: "4813 (PubChem CID 166567236)" },
      { label: "CAS", value: "2023788-19-2" },
      { label: "Sequence", value: "Not listed. A simple residue string was not returned for this record." },
    ],
    researchLead:
      "Recent trial papers retrieved for this name report clinical outcomes. Those outcomes are not repeated. The receptor description stays with the catalog’s existing identity sentence and the PubChem record.",
    citations: [],
    faqs: [
      {
        q: "Why is there no trial summary?",
        a: "The papers found first were outcome trials. Restating those outcomes would read as a claim about this research vial, so they were left off.",
      },
    ],
  },
  glow: {
    overview:
      "GLOW is a three-component catalog blend: GHK-Cu, BPC-157, and TB-500. The 70 mg figure is the combined mass. Individual component weights are not published. Chemistry for each named component is on that component’s page.",
    appearance: "The catalog illustration shows a single capped vial of lyophilized solid. It does not show three separate vials.",
    chemistry: [
      { label: "Labeled total", value: "70 mg combined" },
      { label: "Named components", value: "GHK-Cu, BPC-157, TB-500" },
      { label: "Component masses", value: "Not published" },
    ],
    researchLead:
      "Published papers linked from the component pages studied GHK, BPC-157, or thymosin beta-4 individually. They are not studies of this blended vial.",
    citations: [],
    faqs: [
      {
        q: "Can I calculate how many milligrams of each peptide are in the 70 mg?",
        a: "No. The catalog says individual component weights are unpublished.",
      },
    ],
  },
  "kisspeptin-10": {
    overview:
      "Kisspeptin-10 is the decapeptide PubChem lists as human metastin residues 45–54. The sequence on that record is H-Tyr-Asn-Trp-Asn-Ser-Phe-Gly-Leu-Arg-Phe-NH2. A retrieved paper described intravenous administration in dogs; its protocol is not repeated here.",
    appearance: "A ResearchPX catalog illustration, not a photograph of the released lot. It names the compound and the 10 mg size and does not print a lot number.",
    chemistry: [
      { label: "Sequence", value: "H-Tyr-Asn-Trp-Asn-Ser-Phe-Gly-Leu-Arg-Phe-NH2", href: pub(25240297) },
      { label: "One-letter sequence", value: "YNWNSFGLRF" },
      { label: "Formula", value: "C63H83N17O14" },
      { label: "Molecular weight", value: "1302.4 (PubChem CID 25240297)" },
      { label: "CAS", value: "374675-21-5" },
    ],
    researchLead:
      "Identity is taken from PubChem CID 25240297, which also calls this peptide human metastin 45–54. No administration study is summarized on this page.",
    citations: [],
    faqs: [
      {
        q: "Why is there no price?",
        a: "Wholesale Peptide Labs posted a certificate for Kisspeptin-10 10 mg but did not list the vial as a priced catalog product. ResearchPX has not set a price. Use Ask about price until the owner confirms it.",
      },
    ],
  },
  klow: {
    overview:
      "KLOW is a four-component catalog blend: the three components in GLOW, plus KPV. The 80 mg figure is the total blend weight. Individual component weights are not published.",
    appearance: "The catalog illustration shows a single capped vial of lyophilized solid.",
    chemistry: [
      { label: "Labeled total", value: "80 mg combined" },
      { label: "Named components", value: "GHK-Cu, BPC-157, TB-500, KPV" },
      { label: "Component masses", value: "Not published" },
    ],
    researchLead:
      "Use the component pages for published identifiers and papers. Those papers do not describe this four-part vial.",
    citations: [],
    faqs: [
      {
        q: "How does KLOW differ from GLOW?",
        a: "KLOW adds KPV and is labeled 80 mg total. GLOW is labeled 70 mg total without KPV. Neither listing publishes the split.",
      },
    ],
  },
  wolverine: {
    overview:
      "Wolverine is a two-component blend of BPC-157 and TB-500 in equal amounts by mass. A 10 mg vial is 5 mg of each named component. A 20 mg vial is 10 mg of each. Those splits follow the catalog rule, not a separate assay.",
    appearance: "The catalog illustration shows a single capped vial of lyophilized solid.",
    chemistry: [
      { label: "Named components", value: "BPC-157 and TB-500" },
      { label: "Split", value: "Equal by mass" },
    ],
    researchLead:
      "Papers on the component pages concern BPC-157 or thymosin beta-4 alone. They are not papers on this blend.",
    citations: [],
    faqs: [
      {
        q: "Is the equal split measured for each lot?",
        a: "The catalog states the pairing is equal by mass. A lot assay is not on file.",
      },
    ],
  },
  "cagri-sema-blend": {
    overview:
      "This blend places cagrilintide (supplier label C-AMYLIN / Cagrilitide) and semaglutide in one vial. The size 5 mg / 5 mg means 5 mg of each, 10 mg total, as stated in the catalog.",
    appearance: "The catalog illustration shows a single capped vial of lyophilized solid.",
    chemistry: [
      { label: "Labeled split", value: "5 mg cagrilintide and 5 mg semaglutide" },
      { label: "Component records", value: "See the Cagrilitide and Semaglutide pages" },
    ],
    researchLead:
      "The amylin-analogue review and the semaglutide discovery paper describe the separate compounds. They do not describe this paired vial.",
    citations: [],
    faqs: [
      {
        q: "Is the single-compound cagrilintide vial included in this price?",
        a: "No. The blend and the single-compound vial are separate catalog lines.",
      },
    ],
  },
  "cjc-1295-no-dac-ipamorelin": {
    overview:
      "This vial pairs modified GRF (1–29), the no-DAC form named by the supplier, with ipamorelin. The size 5 mg / 5 mg is 5 mg of each. PubChem’s CJC-1295 record is the maleimido (DAC) derivative, so that record is not used as the formula for the no-DAC half. Ipamorelin’s record is on the Ipamorelin page.",
    appearance: "The catalog illustration shows a single capped vial of lyophilized solid.",
    chemistry: [
      { label: "Labeled split", value: "5 mg modified GRF (1–29) without DAC, and 5 mg ipamorelin" },
      { label: "No-DAC sequence and formula", value: "Not listed. A matching public record was not attached, and the DAC record was not substituted." },
    ],
    researchLead:
      "The ipamorelin paper and the CJC-1295 DAC paper are about those substances individually. The DAC paper is not a description of the no-DAC component in this blend.",
    citations: [],
    faqs: [
      {
        q: "Why doesn’t this page reuse the CJC-1295 formula?",
        a: "That PubChem formula belongs to the maleimido derivative, which is the with-DAC listing. Using it here would misstate the no-DAC component.",
      },
    ],
  },
};

export function factsFor(slug: string) {
  return facts[slug];
}

export function citationHref(citation: Citation) {
  return citation.doi ? `https://doi.org/${citation.doi}` : pmid(citation.pmid);
}
