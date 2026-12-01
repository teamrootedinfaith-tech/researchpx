import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts08: BlogPost[] = [
  post({
    slug: "bpc-157-sequence-origin-and-what-the-literature-covers",
    title: "BPC-157: Sequence, Origin, and What the Literature Covers",
    description: "BPC-157 is a synthetic 15-residue peptide discussed in a laboratory literature that is largely animal and isolated-tissue work.",
    referenceIds: ["sikiric-2011"],
    related: [{ href: "/products/bpc-157/", label: "BPC-157 in the ResearchPX catalog" }],
    sections: [
      {
        heading: "The listing and the sequence length",
        paragraphs: [
          "The ResearchPX [BPC-157 listing](/products/bpc-157/) is the catalog record for this peptide: the name, the masses offered, and the lyophilized research solid. BPC-157 is discussed in the published literature as a pentadecapeptide, fifteen residues, related to a partial sequence studied by the Sikiric group and colleagues. This note uses that length as the identifying fact. It does not copy a procedure from those papers onto a vial.",
          "Sikiric and coauthors, Current Pharmaceutical Design, 2011, PMID 21548867, survey a body of laboratory experiments on this pentadecapeptide. The survey's existence is why the peptide has a research record. This page does not adopt the survey's framing. It uses the paper as a pointer to experiments that were run in laboratory models, largely animals and isolated preparations, not as a catalog of outcomes for people.",
        ],
      },
      {
        heading: "Origin in the research record",
        paragraphs: [
          "The name BPC refers to a body-protection compound investigated as a gastric peptide fraction, and 157 is the synthetic pentadecapeptide partial sequence used in the later papers. That is an origin statement about nomenclature. It is not a claim that the solid in a research vial is a stomach isolate. The catalog solid is a synthetic research material. The papers are the experimental literature attached to the sequence.",
          "A 2011 review covers many experiments. Summarizing every endpoint would repeat claims this site will not make. The accurate summary is bibliographic: there is a multi-year laboratory literature, the cited review collects a portion of it, and the experiments are not specifications printed on ResearchPX certificates.",
        ],
      },
      {
        heading: "What a certificate still has to do",
        paragraphs: [
          "Identity and purity for a given vial are the statements on a certificate that matches compound, size, and lot. The documents library posts supplier certificates when they exist for a size. A review from 2011 does not match your lot. HPLC area percent, if printed, is still only HPLC area percent. The notes on chromatographic purity and on lot numbers apply here without any special exception for this peptide.",
          "If a size has no posted PDF, the literature does not fill the gap. The absence of a certificate is the absence of a certificate.",
        ],
      },
      {
        heading: "Limits of this summary",
        paragraphs: [
          "This summary does not rank experiments, does not extract amounts from the papers, and does not describe how a solid was prepared in those studies. Amounts in papers are experimental conditions in those papers. They are not information this site reprints. Readers who open PMID 21548867 should read it as the authors' review, including its limits, and should not paste its language onto a product page.",
          "Research use only applies. Not for human or veterinary use. The phrase is doing the same work here as on the rest of the site.",
        ],
      },
      {
        heading: "A companion comparison",
        paragraphs: [
          "BPC-157 is compared with TB-500 in a separate note, because both names appear in the catalog and readers confuse them. That note is about how the published records differ. It is not a reason to combine the materials.",
          "Use the product page for the listing, the documents library for PDFs, and the PMID for the review. Three sources, three jobs.",
        ],
      },
    ],
  }),
  post({
    slug: "bpc-157-vs-tb-500-what-differs-in-the-published-research",
    title: "BPC-157 vs TB-500: What Differs in the Published Research",
    description: "BPC-157 is a 15-residue synthetic peptide. TB-500 is listed here as a 43-residue thymosin beta-4 peptide. The research records are not the same.",
    referenceIds: ["sikiric-2011", "low-1982"],
    related: [
      { href: "/products/bpc-157/", label: "BPC-157 in the ResearchPX catalog" },
      { href: "/products/tb-500/", label: "TB-500 in the ResearchPX catalog" },
    ],
    sections: [
      {
        heading: "Two listings, two lengths",
        paragraphs: [
          "The [BPC-157 listing](/products/bpc-157/) and the [TB-500 listing](/products/tb-500/) are different catalog items. The TB-500 page states that the supplier identifies the product as a 43-amino-acid thymosin beta-4 peptide, in a 10 mg vial. BPC-157 is the 15-residue peptide discussed in the Sikiric literature. Fifteen is not forty-three. A comparison that ignores length has already failed.",
          "Low and Goldstein, Journal of Biological Chemistry, 1982, PMID 7054160, is a chemical characterization of thymosin beta 4. Sikiric and colleagues, Current Pharmaceutical Design, 2011, PMID 21548867, survey laboratory work on the pentadecapeptide. The papers are about different molecules. They are cited so the difference has a bibliographic anchor, not so their experimental details can be merged.",
        ],
      },
      {
        heading: "What each research record covers",
        paragraphs: [
          "The thymosin beta-4 paper is a chemical characterization: sequence-level description of that polypeptide as studied by those authors. It is not a paper about BPC-157. The 2011 survey is about the 15-residue peptide and the laboratory experiments collected there, largely animal and isolated preparations. It is not a paper about thymosin beta-4. Readers who want the endpoints should open the papers. This note will not restate them as properties of a vial.",
          "Neither paper is a certificate. Lot-matched HPLC or mass data, if they exist for a ResearchPX size, are on the documents library. A 1982 characterization and a 2011 survey do not match a modern lot number.",
        ],
      },
      {
        heading: "What the comparison is not",
        paragraphs: [
          "The comparison is not a combination and not a ranking. The catalog also lists blends that name BPC-157 and TB-500 together, such as GLOW. Those blends are separate SKUs with their own labeled masses. This note does not tell anyone to create such a blend, and it does not interpret a blend as a finding of either paper. Composition of those blends is covered in the GLOW and KLOW note.",
          "Research use only applies to both listings. Nothing here is a procedure, and nothing here says the polypeptides are interchangeable because both are sold as research solids.",
        ],
      },
      {
        heading: "A compact distinction",
        paragraphs: [
          "BPC-157: about 15 residues, research record surveyed in PMID 21548867, catalog listing under its own name. TB-500: supplier designation thymosin beta-4, 43 residues as stated on our listing, chemical characterization literature anchored by PMID 7054160. Analytical results: only the matched certificate.",
          "Use the two product links for masses and wording. Use the documents library for PDFs. Use the PMIDs for the papers. Do not let a shared shopping category erase the sequence difference.",
        ],
      },
    ],
  }),
  post({
    slug: "mots-c-a-mitochondrial-peptide-research-profile",
    title: "MOTS-c: A Mitochondrial Peptide Research Profile",
    description: "MOTS-c is a 16-residue peptide encoded in mitochondrial DNA. The cited papers report cell and animal experiments.",
    referenceIds: ["lee-2015", "reynolds-2021"],
    related: [{ href: "/products/mots-c/", label: "MOTS-c in the ResearchPX catalog" }],
    sections: [
      {
        heading: "The catalog sentence",
        paragraphs: [
          "The ResearchPX [MOTS-c listing](/products/mots-c/) calls MOTS-c a 16-amino-acid peptide encoded in mitochondrial DNA and says researchers study it in the context of cellular metabolism. The listed presentation is a 10 mg vial. This note stays inside that description and inside two papers a reader can open.",
          "Lee and colleagues, Cell Metabolism, 2015, PMID 25738459, reported a mitochondrial open reading frame that encodes a 16-residue peptide and described experiments in cells and in mice. Reynolds and colleagues, Nature Communications, 2021, PMID 33473109, reported further work in mice, including animals in which the authors studied physical function. Both are animal and cell papers. Describing them is not a statement about people.",
        ],
      },
      {
        heading: "What mitochondrial encoded means",
        paragraphs: [
          "Most peptides discussed on this site are synthesized chemically from a chosen sequence. MOTS-c is interesting in the literature because the sequence was identified as encoded in mitochondrial DNA, in the 12S rRNA region, rather than in the nuclear genome. That is a statement about where the gene sits. The vial on a catalog page is still a synthetic research solid, not a mitochondrion and not a tissue extract.",
          "The 16-residue length is the identifying count in the 2015 paper and on our listing. A certificate, if posted for the 10 mg size and your lot, is what connects a container to an analytical result. The papers do not do that job.",
        ],
      },
      {
        heading: "What the papers examined, narrowly",
        paragraphs: [
          "The 2015 paper's experiments include cultured cells and mouse studies related to metabolic measurements the authors chose. The 2021 paper extends mouse work. This summary does not extract those measurements, does not repeat amounts the authors administered, and does not translate a mouse result into a human one. The PMIDs are in the reference list so the experiments can be read in the original.",
          "A review of limitations belongs to the papers themselves: sample, species, and the authors' own discussion. This note will not launder those limits by quoting only a hopeful sentence. If you cite the papers, cite the species.",
        ],
      },
      {
        heading: "Documents and the solid",
        paragraphs: [
          "MOTS-c is sold here as a research material. Chromatographic purity, if printed on a posted certificate, is an HPLC result under the rules in the HPLC note. Lot match still governs. The [documents library](/documents/) is the list of posted PDFs. A Cell Metabolism paper from 2015 is not one of those PDFs.",
          "Research use only. Not for human or veterinary use. The mouse experiments remain mouse experiments.",
        ],
      },
      {
        heading: "A profile in one paragraph",
        paragraphs: [
          "MOTS-c, on this site, is a 16-amino-acid peptide whose sequence was reported as mitochondrially encoded, studied in cells and mice in the two papers cited, and listed as a 10 mg lyophilized research vial. Analytical claims belong on a matched certificate. Experimental claims belong in the papers, with the species attached.",
          "That profile is complete enough to keep the name straight. It is not a study design.",
        ],
      },
    ],
  }),
  post({
    slug: "glow-vs-klow-whats-in-each-research-blend",
    title: "GLOW vs KLOW: What's in Each Research Blend",
    description: "GLOW and KLOW are catalog blends. GLOW lists three components and a 70 mg combined mass. KLOW adds KPV and lists an 80 mg combined mass.",
    referenceIds: ["pickart-1973", "sikiric-2011", "low-1982"],
    related: [
      { href: "/products/glow/", label: "GLOW in the ResearchPX catalog" },
      { href: "/products/klow/", label: "KLOW in the ResearchPX catalog" },
      { href: "/products/kpv/", label: "KPV in the ResearchPX catalog" },
    ],
    sections: [
      {
        heading: "Composition is what the catalog prints",
        paragraphs: [
          "The [GLOW listing](/products/glow/) says the blend brings a copper peptide complex together with BPC-157 and TB-500 in one vial, and that the 70 mg label is the combined mass of all three components. The components named are GHK-Cu, BPC-157, and TB-500. The [KLOW listing](/products/klow/) says KLOW contains those three components plus KPV, and that the 80 mg label is the total blend weight. This note does not add a per-component split. The catalog does not publish one.",
          "Individual component masses are therefore not stated here. A reader who wants a number the listing does not give will not find it in this article. The honest composition statement is the component list plus the combined labeled mass.",
        ],
      },
      {
        heading: "What each name refers to, separately",
        paragraphs: [
          "GHK-Cu is the copper complex of glycyl-histidyl-lysine, discussed in the 1973 Pickart and Thaler paper, PMID 4349963, as a serum tripeptide studied in cell culture. BPC-157 is the 15-residue peptide in the literature surveyed by Sikiric and colleagues, PMID 21548867. TB-500 is identified on our TB-500 listing as a 43-amino-acid thymosin beta-4 peptide, with chemical characterization literature such as Low and Goldstein, PMID 7054160. KPV is listed on its own [KPV page](/products/kpv/) as the tripeptide lysine-proline-valine. Those are identities of the named components, not a statement that each paper studied the blend.",
          "None of those papers is a paper about GLOW or KLOW as sold. The blends are catalog compositions. The papers are about the separate molecules. Citing them explains the component names. It does not create a published blend experiment.",
        ],
      },
      {
        heading: "How the two blends differ",
        paragraphs: [
          "GLOW's component list has three names and a 70 mg combined label. KLOW's component list has those three plus KPV, and an 80 mg combined label. The difference a reader can verify on the site is that extra component and the different combined mass. Anything finer, such as a ratio, is not on the listing and is not inferred here.",
          "Each blend is its own vial and its own lot. A certificate for GLOW, if posted for that size, is not a certificate for KLOW. The documents library matches reports to the compound and size named on the PDF. Blend names have to match too.",
        ],
      },
      {
        heading: "What composition does not mean",
        paragraphs: [
          "Listing three or four research peptides in one vial is a manufacturing description. It is not a finding that the combination was studied in the papers cited for the parts. It is not a purity claim. Purity, if any, is the figure printed on a matched certificate.",
          "Research use only applies to both listings. The component papers remain papers about cells or animals, or chemical characterization, as cited. They are not instructions, and the blend page is not an instruction either.",
        ],
      },
      {
        heading: "A composition box",
        paragraphs: [
          "GLOW: GHK-Cu, BPC-157, TB-500; 70 mg combined mass; per-component split not published on the catalog. KLOW: GHK-Cu, BPC-157, TB-500, and KPV; 80 mg combined mass; per-component split not published on the catalog. Links above go to those listings and to KPV. Single-compound pages for GHK-Cu, BPC-157, and TB-500 exist and are the right place for the single-ingredient descriptions.",
          "If a future catalog edit publishes a split, the catalog page will say so. Until then, this article will not be more precise than the listing.",
        ],
      },
    ],
  }),
];
