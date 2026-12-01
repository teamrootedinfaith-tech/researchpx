import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts02: BlogPost[] = [
  post({
    slug: "what-hplc-purity-means-and-what-it-doesnt",
    title: "What HPLC Purity Means and What It Doesn't",
    description: "HPLC purity on a peptide certificate is usually an area percent from one chromatogram. It is not identity, water content, or a complete mass balance.",
    referenceIds: ["usp-621", "ich-q2r1", "ich-q2r2", "fda-methods-2015"],
    related: [
      { href: "/documents/", label: "ResearchPX COA library" },
      { href: "/blog/hplc-vs-lc-ms-how-research-peptides-are-identified-and-purity-tested/", label: "HPLC and LC-MS, compared" },
    ],
    sections: [
      {
        heading: "Area percent is a ratio of peak areas",
        paragraphs: [
          "When a peptide certificate prints an HPLC purity, the number is usually an area percent. The laboratory integrates the peaks in one chromatogram, takes the area of the peak it calls the main component, and divides by the total area of the peaks included in that integration. United States Pharmacopeia General Chapter <621> describes chromatographic measurement, including peak area, as a way to compare detector response under a stated set of conditions.",
          "That ratio is not a weighed mass of peptide divided by the mass of the vial contents. Detector response depends on the compound and on the wavelength or detector in use. Two different peptides can produce different peak areas from the same mass. An area percent can therefore be higher or lower than a mass fraction. Calling the figure purity is common on certificates. Reading it as a mass balance is a different claim, and the chromatogram alone does not make that claim.",
        ],
      },
      {
        heading: "The method defines which peaks exist",
        paragraphs: [
          "A chromatogram shows what that method separated. Column chemistry, gradient, temperature, and detection wavelength decide which impurities leave the main peak and which stay underneath it. ICH Q2(R1) and the later Q2(R2) guideline treat specificity as a validation characteristic: the procedure should be able to assess the analyte in the presence of things that might be expected in the sample. A certificate rarely includes that full specificity study. It includes the result of whatever procedure the laboratory ran.",
          "If an impurity co-elutes with the main peak, its area is counted inside the main peak. The area percent then looks cleaner than a method that separates the same impurity. This is why two laboratories can print two different percentages for one lot without either laboratory mis-adding the areas. The procedures were different. Comparing those percentages as if they were the same measurement leaves out the method.",
        ],
      },
      {
        heading: "Identity is a separate question",
        paragraphs: [
          "A large peak at the retention time the laboratory expects is evidence about retention, not a full identification. Identification in chromatographic work is stronger when an orthogonal method agrees. Mass spectrometry can supply a mass that matches the expected peptide, and a fragmentation pattern can support a sequence. HPLC area percent does not, by itself, prove the sequence. A note that compares HPLC with LC-MS is the place to read that distinction in more detail.",
          "FDA's 2015 guidance on analytical procedures and methods validation describes the documentation sponsors keep when a procedure is used for a drug or biologic, including what the procedure is intended to measure. A research-material certificate is not that sponsor file. The guidance still supplies a plain question for a reader: does the printed test measure purity as area percent, or does a different line on the same page measure something else, such as mass balance or water?",
        ],
      },
      {
        heading: "What the percentage leaves out",
        paragraphs: [
          "Water, counter-ions, and residual solvents may contribute mass and still produce little or no peak in a peptide HPLC method aimed at the peptide backbone. A vial can show a high area percent and still contain a substantial mass of material that is not the peptide. Net peptide content, discussed in a separate note, is the name usually given to that mass-fraction question. HPLC purity and net peptide content answer different questions and should be copied down as different lines if both appear.",
          "The percentage also says nothing about how the closed vial will behave months later. A chromatographic result is a snapshot of the sample the laboratory prepared from the lot it received. It is not a stability program. If the certificate has no storage statement, the certificate has no storage statement. Do not infer one from the size of the main peak.",
        ],
      },
      {
        heading: "How ResearchPX prints the figure",
        paragraphs: [
          "On the [documents library](/documents/), the purity figure next to a catalog size is the number printed on the supplier certificate for that compound and size. The page also records that two posted reports print under a laboratory line of greater than 98 percent: one lot of CJC-1295 with DAC and one lot of IGF1-LR3. Those printed numbers are part of the public record on the site. A blog note does not replace them and does not round them into a single house claim.",
          "When you read a percentage on a ResearchPX certificate, keep the method name beside it. If the PDF says HPLC, read the number as an HPLC result. If a second test is listed, read that second number on its own line. The certificate is doing its job when a reader can tell those lines apart.",
        ],
      },
      {
        heading: "A practical note to write in the margin",
        paragraphs: [
          "Copy four things into your own notes: the area percent, the method name, the detection details if they are printed, and the lot number. Then ask what the percentage is a percentage of. If the page does not say, the honest note is that the denominator was not stated beyond the chromatogram the laboratory integrated.",
          "None of this makes a research peptide into a finished drug, and none of it is a set of handling steps beyond reading. It is a way to keep a chromatographic result in the bounds of the chromatogram that produced it.",
        ],
      },
    ],
  }),
];
