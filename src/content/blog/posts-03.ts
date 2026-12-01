import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;
function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const posts03: BlogPost[] = [
  post({
    slug: "hplc-vs-lc-ms-how-research-peptides-are-identified-and-purity-tested",
    title: "HPLC vs LC-MS: How Research Peptides Are Identified and Purity-Tested",
    description: "HPLC and LC-MS answer different questions on a peptide certificate. One separates and integrates peaks. The other adds a mass measurement.",
    referenceIds: ["usp-621", "ich-q2r2", "fda-methods-2015"],
    related: [
      { href: "/documents/", label: "ResearchPX COA library" },
      { href: "/blog/what-hplc-purity-means-and-what-it-doesnt/", label: "What HPLC purity means" },
    ],
    sections: [
      {
        heading: "Two instruments, two kinds of evidence",
        paragraphs: [
          "High-performance liquid chromatography and liquid chromatography coupled to mass spectrometry share a separation step and then diverge. In HPLC alone, the detector is often ultraviolet absorbance at a stated wavelength. The output is a trace of detector response against time. In LC-MS, the material leaving the column is also weighed, in mass units, by a mass spectrometer. A certificate that names only HPLC is not silently including a mass assignment.",
          "United States Pharmacopeia General Chapter <621> is the compendial description of chromatographic practice that laboratories cite when they talk about peaks, retention, and area. It does not turn an HPLC trace into a mass spectrum. If a peptide COA lists both tests, read them as neighbors, not as synonyms. If it lists one, do not borrow the other from a different lot.",
        ],
      },
      {
        heading: "What HPLC is equipped to show",
        paragraphs: [
          "HPLC is equipped to show whether the method separated more than one peak and how the integrated areas compare. Retention time is compared with a reference when the laboratory ran one. Peak shape and the number of small peaks are part of the same trace. The area percent, discussed in the note on HPLC purity, is the arithmetic summary of that integration. It is a statement about the chromatogram.",
          "Specificity, in the language of ICH Q2(R2), is the ability of a procedure to assess the analyte in the presence of other components that may be present. A validated HPLC method can be specific under the conditions that were studied. A one-page certificate usually does not include that study. The reader sees the conditions that were printed, such as column, gradient, and wavelength, and the result those conditions produced.",
        ],
      },
      {
        heading: "What a mass measurement adds",
        paragraphs: [
          "A mass spectrometer attached after the column reports a mass-to-charge value for ions formed from the peak. For a peptide, that value is compared with the mass calculated from a proposed sequence, often as a singly or multiply charged ion, and sometimes as a distribution of isotopes. Agreement between an observed mass and a calculated mass supports identity. It does not, by itself, locate every residue if several sequences share a mass.",
          "Fragmentation, when the certificate or the attached spectrum includes it, breaks the peptide into smaller ions. Those pieces can support a sequence more strongly than an intact mass alone. Many research-material certificates stop at an intact mass plus an HPLC area percent. That pair is already two tests. It is not every test a compendial monograph might list for a licensed product, and it should not be described as if it were.",
        ],
      },
      {
        heading: "Why the percentages need not match",
        paragraphs: [
          "HPLC area percent and an MS signal are not the same denominator. Ultraviolet area depends on how strongly the compound absorbs at the wavelength in use. Electrospray response depends on how readily the peptide forms ions. An impurity that absorbs weakly can be a small HPLC peak and still be visible by mass, or the reverse. Printing both numbers without saying which detector produced which number invites a false comparison.",
          "FDA's 2015 guidance on analytical procedures asks sponsors to document what a procedure measures. The same discipline helps a reader of a research certificate. Write HPLC beside the area percent and LC-MS beside the mass. If the page uses the single word purity for both, look for the method line before you copy the number into a note.",
        ],
      },
      {
        heading: "How this appears on posted ResearchPX reports",
        paragraphs: [
          "The [documents library](/documents/) shows the tests and the purity figure printed on each posted supplier certificate. It does not add an LC-MS result that the PDF does not contain, and it does not hide an HPLC result behind a different assay. When you open a PDF from that library, use the method names on that PDF. The blog can explain the words. It cannot supply a spectrum that was not issued.",
          "A catalog page describes the compound ResearchPX lists. It is not a second certificate. Identity and purity for a given vial remain the statements on the certificate that carries that vial's lot number, read with the limits described above.",
        ],
      },
      {
        heading: "A side-by-side reading",
        paragraphs: [
          "Make two columns. In the first, write the HPLC conditions that are printed and the area percent. In the second, write the mass that is printed and whether any fragment data are attached. If a column is empty, leave it empty. An empty mass column means the report did not state a mass. It does not mean the mass was checked and then omitted for brevity.",
          "Orthogonal tests are valuable because they fail in different ways. HPLC can miss a co-eluting impurity. A single mass can miss a sequence that shares that mass. Reading both, when both are present, is how a certificate becomes more than a headline percentage.",
        ],
      },
    ],
  }),
  post({
    slug: "net-peptide-content-vs-purity",
    title: "Net Peptide Content vs Purity",
    description: "Chromatographic purity and net peptide content measure different things. One is usually an area percent. The other is a mass fraction of peptide.",
    referenceIds: ["usp-621", "ich-q2r1", "fda-methods-2015"],
    related: [
      { href: "/blog/what-hplc-purity-means-and-what-it-doesnt/", label: "What HPLC purity means" },
      { href: "/documents/", label: "ResearchPX COA library" },
    ],
    sections: [
      {
        heading: "Two lines that should not be merged",
        paragraphs: [
          "Purity on a peptide certificate and net peptide content are easy to collapse into one idea, and they should not be collapsed. Purity, in the HPLC sense used on most research certificates, is an area percent from a chromatogram. Net peptide content is a statement about how much of the mass in the container is the peptide rather than water, counter-ion, or other non-peptide mass. A vial can be described with either number, with both, or with only one.",
          "United States Pharmacopeia General Chapter <621> covers the chromatographic half of that pair. It does not define net peptide content. When a certificate prints a single percentage and does not name the method, a reader cannot tell which half was measured. The first task is to find the method name. The second is to copy the number onto the line that matches that method.",
        ],
      },
      {
        heading: "What sits in the mass that is not peptide",
        paragraphs: [
          "Peptides are often isolated as salts. Acetate and trifluoroacetate are common counter-ions in synthetic preparations. They add mass. Water that remains after drying adds mass. Residual solvent adds mass. Those components can be real parts of the powder and still contribute little to an HPLC trace aimed at the peptide bond chromophore. A high area percent does not cancel them.",
          "Amino acid analysis, nitrogen determination, or another mass-based assay is the usual way a laboratory assigns a peptide content as a fraction of total mass. Those assays have their own calibration and their own sources of error. ICH Q2(R1) lists accuracy and precision among the characteristics of a validated procedure. A content figure without a named procedure is a number with an unstated basis. Write the basis down when the certificate gives it.",
        ],
      },
      {
        heading: "Why the two percentages diverge",
        paragraphs: [
          "Imagine a chromatogram in which the main peak is nearly all of the peptide-like area, while a separate Karl Fischer water result shows water in the powder. The area percent and the water result are both informative, and neither replaces the other. Subtracting water, counter-ion, and residual solvent from the total mass is how a content figure is built when a laboratory does that arithmetic. The certificate either shows that arithmetic or it does not.",
          "FDA's 2015 guidance on analytical procedures distinguishes procedures by what they are intended to measure. Assay of the active substance and a chromatographic impurity profile are different intentions. Research certificates use plainer labels, but the distinction travels. If you need a mass of peptide, an area percent is the wrong line to multiply by the fill weight, unless the issuer has stated that the percentage is a mass fraction.",
        ],
      },
      {
        heading: "How to record both when both are printed",
        paragraphs: [
          "Use two rows in your notes. Row one: chromatographic purity, method, result. Row two: peptide content, method, result. If the certificate uses the words assay, content, or purity interchangeably, quote the words and the method rather than translating them. A later reader, including you, should be able to see that the translation was not yours.",
          "The [documents library](/documents/) displays the purity figure printed on each posted supplier certificate. It does not calculate a net peptide content that the PDF omitted. If a posted report has only an HPLC line, the library has only an HPLC line. Treat that as the public record for that lot and size.",
        ],
      },
      {
        heading: "What neither number says",
        paragraphs: [
          "Neither an area percent nor a content percentage tells you the sequence by itself, the microbial status of the lot, or the appropriate laboratory handling beyond what the label and the certificate actually print. They also say nothing about a different vial size. A 5 mg presentation and a 10 mg presentation are different fills. A content percentage, even when it is a true mass fraction, applies to the lot and the presentation that were tested.",
          "Keeping the two ideas apart is the whole of this note. It prevents a chromatographic result from being asked to do the work of a mass balance, and it prevents a mass balance from being asked to do the work of a chromatogram.",
        ],
      },
    ],
  }),
];
