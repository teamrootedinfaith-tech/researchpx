export type Group = "Compounds" | "Blends" | "Supplies";

export type Option = {
  sku: string;
  size: string;
  pack: string;
  /** Null means the owner has not set a ResearchPX price. */
  price: number | null;
  image: string;
};

/** Static product photos are not content-hashed, so this query makes a replaced file show immediately. */
export function productImage(file: string) {
  return `/images/${file}?v=20261201b`;
}

export type Product = {
  name: string;
  slug: string;
  group: Group;
  kind: string;
  overview: string;
  components: string[];
  keywords: string[];
  options: Option[];
};

/** Catalog copy and prices carried from the ResearchPX preview storefront. */
export const catalog: Product[] = [
  {
    name: "GHK-Cu",
    slug: "ghk-cu",
    group: "Compounds",
    kind: "Copper peptide complex",
    overview:
      "GHK-Cu pairs the three-amino-acid peptide glycyl‑histidyl‑lysine with copper. The labeled mass refers to the complex.",
    components: ["GHK-Cu"],
    keywords: ["copper peptide", "glycyl-histidyl-lysine"],
    options: [
      { sku: "ghk1", size: "50 mg", pack: "1 vial", price: 34, image: productImage("GHK-Cu_50mg.webp") },
      { sku: "ghk2", size: "50 mg", pack: "2 vials", price: 64, image: productImage("GHK-Cu_50mg_two-pack.webp") },
    ],
  },
  {
    name: "BPC-157",
    slug: "bpc-157",
    group: "Compounds",
    kind: "Synthetic pentadecapeptide",
    overview:
      "Body Protection Compound 157 is a 15-amino-acid research peptide. Both vial sizes contain BPC-157 as the named compound.",
    components: ["BPC-157"],
    keywords: ["pentadecapeptide"],
    options: [
      { sku: "bpc", size: "10 mg", pack: "1 vial", price: 45, image: productImage("BPC-157_10mg.webp") },
      { sku: "BPC-157_5mg", size: "5 mg", pack: "1 vial", price: 35, image: productImage("BPC-157_5mg.webp") },
    ],
  },
  {
    name: "MOTS-c",
    slug: "mots-c",
    group: "Compounds",
    kind: "Mitochondrial peptide",
    overview:
      "MOTS-c is a 16-amino-acid peptide encoded in mitochondrial DNA. Researchers study it in the context of cellular metabolism.",
    components: ["MOTS-c"],
    keywords: ["mitochondrial"],
    options: [{ sku: "mots", size: "10 mg", pack: "1 vial", price: 48, image: productImage("MOTS-c_10mg.webp") }],
  },
  {
    name: "GLOW",
    slug: "glow",
    group: "Blends",
    kind: "Three-component blend",
    overview:
      "GLOW brings a copper peptide complex together with BPC-157 and TB-500 in one vial. The 70 mg label gives the combined mass of all three components.",
    components: ["GHK-Cu", "BPC-157", "TB-500"],
    keywords: ["blend"],
    options: [{ sku: "glow", size: "70 mg", pack: "1 vial", price: 89, image: productImage("GLOW_70mg.webp") }],
  },
  {
    name: "KLOW",
    slug: "klow",
    group: "Blends",
    kind: "Four-component blend",
    overview:
      "KLOW contains the three components found in GLOW, plus KPV. Its 80 mg label gives the total blend weight.",
    components: ["GHK-Cu", "BPC-157", "TB-500", "KPV"],
    keywords: ["blend"],
    options: [{ sku: "klow", size: "80 mg", pack: "1 vial", price: 85, image: productImage("KLOW_80mg.webp") }],
  },
  {
    name: "Wolverine",
    slug: "wolverine",
    group: "Blends",
    kind: "Two-component blend",
    overview:
      "Wolverine pairs BPC-157 and TB-500 in equal amounts by mass. Choose a vial size to see the amount of each peptide.",
    components: ["BPC-157", "TB-500"],
    keywords: ["blend"],
    options: [
      { sku: "wolv", size: "10 mg", pack: "1 vial", price: 57, image: productImage("Wolverine_10mg.webp") },
      { sku: "Wolverine_20mg", size: "20 mg", pack: "1 vial", price: 90, image: productImage("Wolverine_20mg.webp") },
    ],
  },
  {
    name: "AOD-9604",
    slug: "aod-9604",
    group: "Compounds",
    kind: "Growth hormone fragment analogue",
    overview:
      "AOD-9604 is a synthetic peptide modeled on the C-terminal region of human growth hormone. This vial contains the fragment analogue.",
    components: ["AOD-9604"],
    keywords: ["fragment analogue"],
    options: [{ sku: "AOD-9604_5mg", size: "5 mg", pack: "1 vial", price: 45, image: productImage("AOD-9604_5mg.webp") }],
  },
  {
    name: "PX H20",
    slug: "px-h20",
    group: "Supplies",
    kind: "Laboratory diluent",
    overview:
      "This liquid diluent contains water and benzyl alcohol as a preservative. The 3 mL and 10 mL options refer to liquid volume.",
    components: ["Water", "Benzyl alcohol"],
    keywords: ["px h20", "diluent", "benzyl alcohol"],
    options: [
      { sku: "PX-H20_3mL", size: "3 mL", pack: "1 vial", price: 10, image: productImage("PX-H20_3mL.webp") },
      { sku: "PX-H20_10mL", size: "10 mL", pack: "1 vial", price: 15, image: productImage("PX-H20_10mL.webp") },
    ],
  },
  {
    name: "Cagri/Sema Blend",
    slug: "cagri-sema-blend",
    group: "Blends",
    kind: "Amylin analogue and GLP-1 analogue",
    overview:
      "One vial combines the C-AMYLIN compound with PX 1-SM. Each accounts for 5 mg of the 10 mg total.",
    components: ["C-AMYLIN (supplier label: Cagrilitide)", "PX 1-SM"],
    keywords: ["cagrilintide", "cagrilitide", "blend", "px 1-sm"],
    options: [
      {
        sku: "Cagri-Sema_Blend_5mg-5mg",
        size: "5 mg / 5 mg",
        pack: "1 vial",
        price: 64,
        image: productImage("Cagri-Sema_Blend_5mg-5mg.webp"),
      },
    ],
  },
  {
    name: "Cagrilitide",
    slug: "cagrilitide",
    group: "Compounds",
    kind: "Amylin analogue",
    overview:
      "Listed by the supplier as Cagrilitide (C-AMYLIN), this amylin analogue is supplied on its own. The Cagri/Sema blend is a separate formulation.",
    components: ["C-AMYLIN"],
    keywords: ["c-amylin", "cagrilintide"],
    options: [{ sku: "Cagrilitide_5mg", size: "5 mg", pack: "1 vial", price: 50, image: productImage("Cagrilitide_5mg.webp") }],
  },
  {
    name: "CJC-1295 (No DAC) / Ipamorelin",
    slug: "cjc-1295-no-dac-ipamorelin",
    group: "Blends",
    kind: "Two-component blend",
    overview:
      "This vial pairs modified GRF (1–29), the no-DAC form listed by the supplier, with ipamorelin. Each peptide contributes half the blend by mass.",
    components: ["CJC-1295 (No DAC)", "Ipamorelin"],
    keywords: ["modified grf", "no dac", "blend"],
    options: [
      {
        sku: "CJC-1295_Ipamorelin_5mg-5mg",
        size: "5 mg / 5 mg",
        pack: "1 vial",
        price: 65,
        image: productImage("CJC-1295_Ipamorelin_5mg-5mg.webp"),
      },
    ],
  },
  {
    name: "CJC-1295 with DAC",
    slug: "cjc-1295-with-dac",
    group: "Compounds",
    kind: "Growth hormone-releasing factor analogue",
    overview:
      "This form of CJC-1295 includes the Drug Affinity Complex (DAC) modification. The vial lists CJC-1295 with DAC as its sole research compound.",
    components: ["CJC-1295 with DAC"],
    keywords: ["dac", "drug affinity complex"],
    options: [{ sku: "CJC-1295_5mg", size: "5 mg", pack: "1 vial", price: 55, image: productImage("CJC-1295_5mg.webp") }],
  },
  {
    name: "CJC-1295 (No DAC)",
    slug: "cjc-1295-no-dac",
    group: "Compounds",
    kind: "Growth hormone-releasing factor analogue",
    overview:
      "This is the no-DAC form of CJC-1295, listed by the supplier as modified GRF (1–29). It is a separate vial from CJC-1295 with DAC and from the ipamorelin blend. A public formula was not substituted from the DAC record.",
    components: ["CJC-1295 (No DAC)"],
    keywords: ["modified grf", "no dac", "cjc"],
    options: [
      {
        sku: "CJC-1295_NoDAC_5mg",
        size: "5 mg",
        pack: "1 vial",
        price: null,
        image: "/images/image-coming-soon.webp",
      },
    ],
  },
  {
    name: "DSIP",
    slug: "dsip",
    group: "Compounds",
    kind: "Nonapeptide",
    overview:
      "DSIP stands for delta sleep-inducing peptide, the name of a nine-amino-acid molecule studied in neurochemistry.",
    components: ["Delta sleep-inducing peptide"],
    keywords: ["delta sleep-inducing peptide", "nonapeptide"],
    options: [{ sku: "DSIP_5mg", size: "5 mg", pack: "1 vial", price: 35, image: productImage("DSIP_5mg.webp") }],
  },
  {
    name: "Epithalon",
    slug: "epithalon",
    group: "Compounds",
    kind: "Synthetic tetrapeptide",
    overview: "Also cataloged as Epitalon, Epithalon is a four-amino-acid peptide used in cellular research.",
    components: ["Epithalon"],
    keywords: ["epitalon", "tetrapeptide"],
    options: [{ sku: "Epithalon_10mg", size: "10 mg", pack: "1 vial", price: 35, image: productImage("Epithalon_10mg.webp") }],
  },
  {
    name: "IGF1-LR3",
    slug: "igf1-lr3",
    group: "Compounds",
    kind: "IGF-1 analogue",
    overview:
      "Long R3 insulin-like growth factor 1 is an 83-amino-acid analogue of IGF-1. The LR3 designation identifies the extended form used in cell-culture research.",
    components: ["Long R3 IGF-1"],
    keywords: ["igf-1", "long r3", "lr3"],
    options: [{ sku: "IGF1-LR3_1mg", size: "1 mg", pack: "1 vial", price: 70, image: productImage("IGF1-LR3_1mg.webp") }],
  },
  {
    name: "Ipamorelin",
    slug: "ipamorelin",
    group: "Compounds",
    kind: "Synthetic pentapeptide",
    overview:
      "Ipamorelin consists of five amino acids and is studied for its interaction with the growth hormone secretagogue receptor. This listing is the single-compound vial.",
    components: ["Ipamorelin"],
    keywords: ["pentapeptide"],
    options: [{ sku: "Ipamorelin_5mg", size: "5 mg", pack: "1 vial", price: 34, image: productImage("Ipamorelin_5mg.webp") }],
  },
  {
    name: "KPV",
    slug: "kpv",
    group: "Compounds",
    kind: "Tripeptide",
    overview:
      "KPV takes its name from its three amino acids: lysine, proline and valine. This sequence also occurs at the C-terminus of alpha-MSH.",
    components: ["Lys‑Pro‑Val (KPV)"],
    keywords: ["lysine proline valine", "tripeptide"],
    options: [{ sku: "KPV_10mg", size: "10 mg", pack: "1 vial", price: 50, image: productImage("KPV_10mg.webp") }],
  },
  {
    name: "Kisspeptin-10",
    slug: "kisspeptin-10",
    group: "Compounds",
    kind: "Decapeptide",
    overview:
      "Kisspeptin-10 is the 10-residue peptide PubChem lists as human metastin 45–54. This 10 mg vial is a separate catalog entry. ResearchPX has not set a price for it.",
    components: ["Kisspeptin-10"],
    keywords: ["kp-10", "metastin", "kisspeptin"],
    options: [
      {
        sku: "Kisspeptin-10_10mg",
        size: "10 mg",
        pack: "1 vial",
        price: null,
        image: "/images/image-coming-soon.webp",
      },
    ],
  },
  {
    name: "Melanotan 2",
    slug: "melanotan-2",
    group: "Compounds",
    kind: "Cyclic heptapeptide",
    overview:
      "Melanotan 2, also called MT-II, is a seven-amino-acid cyclic peptide studied in melanocortin receptor research.",
    components: ["Melanotan 2"],
    keywords: ["mt-ii", "mt2", "melanotan II"],
    options: [{ sku: "Melanotan_2_10mg", size: "10 mg", pack: "1 vial", price: 40, image: productImage("Melanotan_2_10mg.webp") }],
  },
  {
    name: "NAD+",
    slug: "nad-plus",
    group: "Compounds",
    kind: "Oxidized coenzyme",
    overview:
      "Nicotinamide adenine dinucleotide is a coenzyme involved in electron transfer. The plus sign identifies its oxidized form.",
    components: ["Nicotinamide adenine dinucleotide (NAD+)"],
    keywords: ["nad", "nicotinamide adenine dinucleotide", "coenzyme"],
    options: [{ sku: "NAD+_500mg", size: "500 mg", pack: "1 vial", price: 60, image: productImage("NAD+_500mg.webp") }],
  },
  {
    name: "Oxytocin",
    slug: "oxytocin",
    group: "Compounds",
    kind: "Peptide hormone",
    overview:
      "Oxytocin is a nine-amino-acid peptide hormone. A disulfide bond links two cysteine residues and gives part of the molecule its ring structure.",
    components: ["Oxytocin"],
    keywords: ["nonapeptide"],
    options: [{ sku: "Oxytocin_5mg", size: "5 mg", pack: "1 vial", price: 42, image: productImage("Oxytocin_5mg.webp") }],
  },
  {
    name: "PT-141",
    slug: "pt-141",
    group: "Compounds",
    kind: "Melanocortin peptide",
    overview:
      "PT-141 is the catalog identifier for bremelanotide, a synthetic cyclic peptide studied for its activity at melanocortin receptors.",
    components: ["Bremelanotide (PT-141)"],
    keywords: ["bremelanotide"],
    options: [{ sku: "PT-141_10mg", size: "10 mg", pack: "1 vial", price: 50, image: productImage("PT-141_10mg.webp") }],
  },
  {
    name: "PX 3-RT",
    slug: "px-3-rt",
    group: "Compounds",
    kind: "Three-receptor agonist peptide",
    overview:
      "PX 3-RT, supplier code G3-R, is a single peptide studied at three receptors: GIP, GLP-1 and glucagon. Both sizes contain the same named compound.",
    components: ["PX 3-RT"],
    keywords: ["g3-r", "px 3-rt"],
    options: [
      { sku: "PX-3-RT_10mg", size: "10 mg", pack: "1 vial", price: 75, image: productImage("PX-3-RT_10mg.webp") },
      { sku: "PX-3-RT_30mg", size: "30 mg", pack: "1 vial", price: 155, image: productImage("PX-3-RT_30mg.webp") },
    ],
  },
  {
    name: "Selank",
    slug: "selank",
    group: "Compounds",
    kind: "Tuftsin analogue",
    overview:
      "Selank is a synthetic seven-amino-acid analogue of tuftsin. ResearchPX lists it as an individual lyophilized peptide in a 5 mg vial.",
    components: ["Selank"],
    keywords: ["tuftsin"],
    options: [{ sku: "Selank_5mg", size: "5 mg", pack: "1 vial", price: 25, image: productImage("Selank_5mg.webp") }],
  },
  {
    name: "PX 1-SM",
    slug: "px-1-sm",
    group: "Compounds",
    kind: "GLP-1 analogue",
    overview:
      "PX 1-SM (supplier code G1-S) is a modified peptide that acts at the GLP-1 receptor. The two catalog options differ in mass per vial.",
    components: ["PX 1-SM"],
    keywords: ["px 1-sm", "glp-1"],
    options: [
      { sku: "PX-1-SM_5mg", size: "5 mg", pack: "1 vial", price: 38, image: productImage("PX-1-SM_5mg.webp") },
      { sku: "PX-1-SM_10mg", size: "10 mg", pack: "1 vial", price: 55, image: productImage("PX-1-SM_10mg.webp") },
    ],
  },
  {
    name: "Semax",
    slug: "semax",
    group: "Compounds",
    kind: "ACTH-derived peptide",
    overview:
      "Semax is a synthetic seven-amino-acid peptide derived from an ACTH fragment. This 30 mg presentation contains Semax in lyophilized form.",
    components: ["Semax"],
    keywords: ["acth"],
    options: [{ sku: "Semax_30mg", size: "30 mg", pack: "1 vial", price: 62, image: productImage("Semax_30mg.webp") }],
  },
  {
    name: "Sermorelin",
    slug: "sermorelin",
    group: "Compounds",
    kind: "Growth hormone-releasing factor fragment",
    overview:
      "Sermorelin corresponds to the first 29 amino acids of growth hormone-releasing factor. The supplier identifies the material as the acetate salt.",
    components: ["Sermorelin acetate"],
    keywords: ["acetate", "grf"],
    options: [{ sku: "Sermorelin_5mg", size: "5 mg", pack: "1 vial", price: 35, image: productImage("Sermorelin_5mg.webp") }],
  },
  {
    name: "SS-31",
    slug: "ss-31",
    group: "Compounds",
    kind: "Mitochondria-targeted tetrapeptide",
    overview:
      "SS-31 is also known as elamipretide. Its four-residue structure distinguishes it from the longer mitochondrial peptide MOTS-c.",
    components: ["Elamipretide (SS-31)"],
    keywords: ["elamipretide"],
    options: [{ sku: "SS-31_10mg", size: "10 mg", pack: "1 vial", price: 50, image: productImage("SS-31_10mg.webp") }],
  },
  {
    name: "TA-1",
    slug: "ta-1",
    group: "Compounds",
    kind: "Thymic peptide",
    overview:
      "Thymosin alpha-1, abbreviated TA-1, is a 28-amino-acid peptide studied in immune signaling. It is a distinct molecule from thymosin beta-4.",
    components: ["Thymosin alpha-1"],
    keywords: ["thymosin alpha-1", "thymosin alpha 1"],
    options: [{ sku: "TA-1_10mg", size: "10 mg", pack: "1 vial", price: 80, image: productImage("TA-1_10mg.webp") }],
  },
  {
    name: "TB-500",
    slug: "tb-500",
    group: "Compounds",
    kind: "Thymosin beta-4 research compound",
    overview:
      "The supplier identifies this TB-500 product as a 43-amino-acid thymosin beta-4 peptide. The single-compound vial contains 10 mg.",
    components: ["TB-500 (supplier designation: thymosin beta-4)"],
    keywords: ["thymosin beta-4", "thymosin beta 4"],
    options: [{ sku: "TB-500_10mg", size: "10 mg", pack: "1 vial", price: 40, image: productImage("TB-500_10mg.webp") }],
  },
  {
    name: "Tesamorelin",
    slug: "tesamorelin",
    group: "Compounds",
    kind: "Modified releasing-factor analogue",
    overview:
      "Tesamorelin is a 44-amino-acid analogue of growth hormone-releasing factor with a hexenoyl modification. This vial contains the single peptide.",
    components: ["Tesamorelin"],
    keywords: ["grf"],
    options: [{ sku: "Tesamorelin_10mg", size: "10 mg", pack: "1 vial", price: 65, image: productImage("Tesamorelin_10mg.webp") }],
  },
  {
    name: "PX 2-TZ",
    slug: "px-2-tz",
    group: "Compounds",
    kind: "Dual-receptor agonist peptide",
    overview:
      "PX 2-TZ (supplier code G2-T) is a single peptide studied at both GIP and GLP-1 receptors. The 10 mg and 30 mg presentations differ in vial content.",
    components: ["PX 2-TZ"],
    keywords: ["g2-t", "px 2-tz"],
    options: [
      { sku: "PX-2-TZ_10mg", size: "10 mg", pack: "1 vial", price: 65, image: productImage("PX-2-TZ_10mg.webp") },
      { sku: "PX-2-TZ_30mg", size: "30 mg", pack: "1 vial", price: 120, image: productImage("PX-2-TZ_30mg.webp") },
    ],
  },
];

export const groups: Array<Group | "All"> = ["All", "Compounds", "Blends", "Supplies"];
