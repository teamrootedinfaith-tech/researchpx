import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts05: BlogPost[] = [
  post({
    slug: "how-to-store-lyophilized-research-peptides",
    title: "How to Store Lyophilized Research Peptides",
    description: "What published work on dry lyophilized proteins says about moisture, closure, and the storage line printed on a vial. Powder only.",
    referenceIds: ["wang-2000", "carpenter-1997"],
    related: [
      { href: "/blog/why-research-peptides-ship-as-lyophilized-powder/", label: "Why peptides ship as dry powder" },
      { href: "/documents/", label: "ResearchPX COA library" },
    ],
    sections: [
      {
        heading: "This note is about the dry solid",
        paragraphs: [
          "Lyophilized peptides in research catalogs are dry solids in a closed vial. This note is about keeping that solid dry and about reading the storage words printed on the label or the certificate. It does not describe dissolving the solid, choosing a liquid, or any later laboratory step. Those topics are outside the page on purpose.",
          "The formulation literature that discusses lyophilized proteins treats residual water as a central variable. Wang's 2000 review in the International Journal of Pharmaceutics surveys how drying and the remaining moisture relate to the physical state of solid protein preparations. Carpenter, Pikal, Chang, and Randolph, writing in Pharmaceutical Research in 1997, give practical observations on keeping lyophilized protein solids stable, including the role of moisture and of the closure.",
        ],
      },
      {
        heading: "Moisture is the variable the papers emphasize",
        paragraphs: [
          "A lyophilized cake or powder can take up water from humid air if the stopper or seal is not doing its job, or if the vial is left open. The papers above discuss residual moisture as something that changes the glass-like or crystalline character of a dried protein solid and, with it, the likelihood of later chemical change. They are papers about pharmaceutical protein solids. A short synthetic peptide is not the same molecule, but the physical point about water and a dried solid is the part that transfers without exaggeration.",
          "The practical reading is modest. Keep the vial closed. Do not assume a desiccant outside a sealed pouch replaces a closure that has been removed and poorly replaced. If a certificate prints a water result, that result describes the sample that was tested, not the vial after it has been opened in a humid room. Wang's review is useful here because it separates the drying process from the later life of the solid.",
        ],
      },
      {
        heading: "Read the storage line that is actually printed",
        paragraphs: [
          "ResearchPX catalog pages do not publish one numeric storage temperature for every compound. Some product notes say that a numeric temperature is not published and point readers to the supplier language about keeping lyophilized material cool, dry, and away from direct light. Where a vial label or a posted certificate prints a storage statement, that printed statement is the one that belongs to that container. Do not replace it with a temperature copied from a paper about a different protein.",
          "Carpenter and coauthors discuss temperature together with moisture and formulation, not as a single number that fits every solid. Using their paper as a reason to invent a house temperature for every peptide would misread it. Using it as a reason to take the printed storage line seriously, and to avoid improvising when no line is printed, fits the paper.",
        ],
      },
      {
        heading: "Light, labels, and secondary packaging",
        paragraphs: [
          "Direct light is a separate exposure from humidity. A vial in a closed box is not the same situation as a vial on a bright bench for days. The literature on dried proteins spends more time on moisture and temperature than on light, so this note will not invent a light-sensitivity ranking. It will say that if the label says to protect the vial from light, that instruction is part of the container's own statement.",
          "Secondary packaging, such as a pouch, matters only while it remains intact. Once the pouch is opened, the vial closure is the barrier. Write the date you first open a pouch in your own notebook if your laboratory keeps that kind of record. That date is your record. It is not a new expiry printed by the manufacturer.",
        ],
      },
      {
        heading: "What storage does not change",
        paragraphs: [
          "Careful dry storage does not alter the lot number, the chromatographic result, or the identity tests on the certificate. A well-closed vial with a mismatched lot is still a mismatched lot. Storage practice and document practice are different chores. The [documents library](/documents/) is where posted certificates live. The vial label is where a storage line, if any, is printed.",
          "This page also does not rank suppliers by how cold their warehouse is. ResearchPX does not publish a warehouse temperature log in the catalog. Claims about shipping speed are handled on the shipping page, not here, and this note does not add one.",
        ],
      },
      {
        heading: "A short checklist for the dry vial",
        paragraphs: [
          "Confirm the seal is intact before you rely on the cake remaining as it arrived. Read the storage words on the label and on the certificate if a certificate is posted for that lot and size. Keep the container closed between uses of the still-sealed vial. Record anything your own laboratory requires in its notebook. Stop there.",
          "If you need a number the label does not give, the number is not known from the materials ResearchPX publishes. The protein-formulation papers explain why moisture and closure matter for dried solids. They do not fill in a blank line on a peptide label.",
        ],
      },
    ],
  }),
  post({
    slug: "why-research-peptides-ship-as-lyophilized-powder",
    title: "Why Research Peptides Ship as Lyophilized Powder",
    description: "Why synthetic peptides are commonly distributed as dry lyophilized solids, based on the formulation literature on water and dried proteins.",
    referenceIds: ["wang-2000", "carpenter-1997"],
    related: [
      { href: "/blog/how-to-store-lyophilized-research-peptides/", label: "Storing lyophilized research peptides" },
      { href: "/catalog/", label: "ResearchPX catalog" },
    ],
    sections: [
      {
        heading: "The solid is a way to hold a molecule still",
        paragraphs: [
          "Most research peptides in commerce leave the manufacturer as a dry solid made by freezing a solution and removing the ice under vacuum, the process called lyophilization. The point of that process, in the pharmaceutical literature, is to reduce the water that would otherwise allow chemical change while a protein or peptide sits in a container. Wang's 2000 review treats lyophilization as a central operation in making solid protein preparations and spends much of its length on what the dried state does and does not guarantee.",
          "A peptide is smaller than the therapeutic proteins those reviews usually discuss. The shared fact is physical: a dry solid has less water than the solution it came from. That is a reason manufacturers ship powders. It is not a statement about how fast a parcel moves, and this note does not describe carrier service levels.",
        ],
      },
      {
        heading: "What the cake or powder actually is",
        paragraphs: [
          "The solid in the vial may look like a cake, a crumb, or a loose powder. Appearance is not a purity assay. Collapse or shrinkage can reflect the drying process and the formulation, topics Wang reviews, without telling you the area percent of a chromatogram. The certificate, if one is posted for that lot and size, is still the analytical record. The appearance of the solid is a visual description only.",
          "Carpenter, Pikal, Chang, and Randolph describe lyophilized protein solids as materials whose stability depends on residual moisture, the excipients that were present, and temperature. Synthetic peptide vials often list fewer excipients than those formulations, and many list none on the public catalog page. Do not assume a sugar or a bulking agent is present because a pharmaceutical review discusses one. Read the certificate and the label.",
        ],
      },
      {
        heading: "Why not a ready liquid",
        paragraphs: [
          "A liquid preparation would carry the water that lyophilization is designed to remove. The reviews treat that water as a medium in which degradation reactions are more available. Shipping a dry solid is the industry's usual answer to that problem for peptides and proteins that are distributed for later laboratory preparation. This article stops at the solid. It does not describe preparing a liquid.",
          "The catalog lists peptides as lyophilized research materials with a mass on the vial. The mass is the labeled amount of material in that presentation. It is not a promise about net peptide content unless a certificate prints a content assay. The difference between those ideas is covered in the note on net peptide content and chromatographic purity.",
        ],
      },
      {
        heading: "What the literature does not let us claim",
        paragraphs: [
          "Wang's review is explicit that lyophilization is not magic. Dried proteins can still change, particularly if moisture remains or the solid is held under poor conditions. Quoting the review as if every lyophilized peptide were inert would misrepresent it. The fair statement is narrower: drying is used because water is a problem for long storage of these molecules, and residual moisture remains a variable.",
          "Carpenter's practical paper is advice to formulation scientists designing a freeze-dried protein product. It is not a specification for a research peptide vial, and it is not a shipping schedule. ResearchPX states its own shipping offer on the shipping page. This article does not restate transit times.",
        ],
      },
      {
        heading: "How to use the fact on a product page",
        paragraphs: [
          "When a [catalog](/catalog/) entry says the material is lyophilized, read that as a description of the solid in the vial. Then look for a posted certificate on the documents library for that size. The solid form explains why a laboratory report and a dry container are the two objects you compare. It does not replace either one.",
          "If a listing does not say lyophilized, do not import the word from this article. The product page is the listing. This article is background on why dry peptide solids are common in the research trade.",
        ],
      },
      {
        heading: "A one-sentence summary",
        paragraphs: [
          "Research peptides are commonly shipped as lyophilized solids because removing water is how manufacturers slow chemistry that water would allow, a point developed at length for proteins by Wang and by Carpenter and colleagues. The solid still needs a closed container, a readable lot number, and a certificate that matches, when a certificate exists.",
          "That is the entire shipping-form claim this note is willing to make. Anything about carrier speed, warehouse temperature logs, or later preparation of a liquid belongs on a different page, or nowhere on this site if the site has not published it.",
        ],
      },
    ],
  }),
];
