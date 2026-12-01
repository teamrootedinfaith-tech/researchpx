import type { BlogReference } from "./types";

/** Primary sources used by the blog. Each href is a public DOI, PubMed, ICH, FDA, USP, or ISO record. */
export const blogReferences: BlogReference[] = [
  {
    id: "ich-q2r2",
    text: "International Council for Harmonisation. ICH Q2(R2) Validation of Analytical Procedures. Final guideline, 1 November 2023.",
    href: "https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf",
  },
  {
    id: "ich-q2r1",
    text: "International Council for Harmonisation. ICH Q2(R1) Validation of Analytical Procedures: Text and Methodology. November 2005.",
    href: "https://database.ich.org/sites/default/files/Q2%28R1%29%20Guideline.pdf",
  },
  {
    id: "fda-methods-2015",
    text: "U.S. Food and Drug Administration. Analytical Procedures and Methods Validation for Drugs and Biologics: Guidance for Industry. July 2015.",
    href: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/analytical-procedures-and-methods-validation-drugs-and-biologics",
  },
  {
    id: "fda-endotoxin-2012",
    text: "U.S. Food and Drug Administration. Pyrogen and Endotoxins Testing: Questions and Answers. Guidance for Industry. June 2012.",
    href: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/pyrogen-and-endotoxins-testing-questions-and-answers",
  },
  {
    id: "cfr-211-194",
    text: "U.S. Code of Federal Regulations. 21 CFR 211.194 Laboratory records.",
    href: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-C/part-211/subpart-J/section-211.194",
  },
  {
    id: "cfr-211-84",
    text: "U.S. Code of Federal Regulations. 21 CFR 211.84 Testing and approval or rejection of components, drug product containers, and closures.",
    href: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-C/part-211/subpart-E/section-211.84",
  },
  {
    id: "usp-621",
    text: "United States Pharmacopeia. General Chapter <621> Chromatography. USP–NF.",
    href: "https://www.usp.org/",
  },
  {
    id: "usp-85",
    text: "United States Pharmacopeia. General Chapter <85> Bacterial Endotoxins Test. USP–NF.",
    href: "https://www.usp.org/",
  },
  {
    id: "usp-1225",
    text: "United States Pharmacopeia. General Chapter <1225> Validation of Compendial Procedures. USP–NF.",
    href: "https://www.usp.org/",
  },
  {
    id: "iso-17025",
    text: "International Organization for Standardization. ISO/IEC 17025:2017 General requirements for the competence of testing and calibration laboratories.",
    href: "https://www.iso.org/standard/66912.html",
  },
  {
    id: "wang-2000",
    text: "Wang W. Lyophilization and development of solid protein pharmaceuticals. Int J Pharm. 2000;203(1-2):1-60. doi:10.1016/S0378-5173(00)00423-3. PMID:10967427.",
    href: "https://pubmed.ncbi.nlm.nih.gov/10967427/",
  },
  {
    id: "carpenter-1997",
    text: "Carpenter JF, Pikal MJ, Chang BS, Randolph TW. Rational design of stable lyophilized protein formulations: some practical advice. Pharm Res. 1997;14(8):969-975. doi:10.1023/A:1012180707283. PMID:9279875.",
    href: "https://pubmed.ncbi.nlm.nih.gov/9279875/",
  },
  {
    id: "pickart-1973",
    text: "Pickart L, Thaler MM. Nat New Biol. 1973;243(124):85-87. doi:10.1038/newbio243085a0. PMID:4348406.",
    href: "https://pubmed.ncbi.nlm.nih.gov/4348406/",
  },
  {
    id: "pickart-2015",
    text: "Pickart L, Vasquez-Soltero JM, Margolina A. Biomed Res Int. 2015;2015:648108. doi:10.1155/2015/648108. PMID:26236730.",
    href: "https://pubmed.ncbi.nlm.nih.gov/26236730/",
  },
  {
    id: "lee-2015",
    text: "Lee C, Zeng J, Drew BG, Sallam T, Martin-Montalvo A, Wan J, et al. Cell Metab. 2015;21(3):443-454. doi:10.1016/j.cmet.2015.02.009. PMID:25738459.",
    href: "https://pubmed.ncbi.nlm.nih.gov/25738459/",
  },
  {
    id: "reynolds-2021",
    text: "Reynolds JC, Lai RW, Woodhead JST, Joly JH, Mitchell CJ, Cameron-Smith D, et al. Nat Commun. 2021;12:470. doi:10.1038/s41467-020-20790-0. PMID:33473109.",
    href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
  },
  {
    id: "low-1982",
    text: "Low TL, Goldstein AL. Chemical characterization of thymosin beta 4. J Biol Chem. 1982;257(2):1000-1006. PMID:7054160.",
    href: "https://pubmed.ncbi.nlm.nih.gov/7054160/",
  },
  {
    id: "sikiric-2011",
    text: "Sikiric P, Seiwerth S, Rucman R, Turkovic B, Rokotov DS, Brcic L, et al. Curr Pharm Des. 2011;17(16):1612-1632. PMID:21548867.",
    href: "https://pubmed.ncbi.nlm.nih.gov/21548867/",
  },
  {
    id: "dolotov-2006",
    text: "Dolotov OV, Karpenko EA, Inozemtseva LS, Seredenina TS, Levitskaya NG, Rozyczka J, et al. Brain Res. 2006;1117(1):54-60. doi:10.1016/j.brainres.2006.07.108. PMID:16996037.",
    href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
  },
  {
    id: "najjar-1970",
    text: "Najjar VA, Nishioka K. Nature. 1970;228(5272):672-673. doi:10.1038/228672a0. PMID:5536588.",
    href: "https://pubmed.ncbi.nlm.nih.gov/5536588/",
  },
];

export function referencesById(ids: string[]) {
  return ids.map((id) => {
    const found = blogReferences.find((item) => item.id === id);
    if (!found) throw new Error(`Missing reference ${id}`);
    return found;
  });
}
