import type { BlogPost } from "./types";
import { blogPublished } from "./render-note";

const date = blogPublished;

function post(partial: Omit<BlogPost, "datePublished" | "dateModified">): BlogPost {
  return { ...partial, datePublished: date, dateModified: date };
}

export const blogPosts: BlogPost[] = [
  post({
    slug: "how-to-read-a-peptide-certificate-of-analysis",
    title: "How to Read a Peptide Certificate of Analysis (COA)",
    description: "A field-by-field look at a peptide certificate of analysis: laboratory, date, method, lot, and the printed result.",
    referenceIds: ["ich-q2r1", "fda-methods-2015", "cfr-211-194", "usp-621"],
    related: [{ href: "/documents/", label: "ResearchPX COA library" }],
    sections: [
      {
        heading: "A certificate is a report, not a label",
        paragraphs: [
          "A certificate of analysis is a laboratory report attached to one manufactured lot. It names the material that was tested, the laboratory that issued the report, the date, the methods, and the results that were printed. It is not the vial label, and it is not a set of instructions. People who buy research peptides use the certificate to see whether a specific lot was tested and what that test printout says.",
          "Regulatory writing treats laboratory records as documents that must be attributable and complete for the tests they claim to cover. The U.S. rule on laboratory records describes what a laboratory record is expected to contain when it supports component testing: the sample identity, the method, the result, and the person or laboratory responsible for the record. A commercial peptide COA is not automatically that regulatory record, but the same questions are the right ones to ask of any certificate: who tested it, which lot, which method, and which number was printed.",
        ],
      },
      {
        heading: "Read the header before the percentage",
        paragraphs: [
          "Start at the top of the PDF. Look for the name of the issuing laboratory, the report number, and the date. A date tells you when that report was issued. It does not, by itself, tell you how the material was held after that date. The sample identity should include a compound name and a lot or batch number. If the report also names a mass or a fill, write that down next to the lot. Those three items, compound, size, and lot, are the match you will later make against the vial.",
          "If the laboratory name is a logo only, look for an address or a report identifier elsewhere on the page. Accreditation, when it is claimed, is usually stated as a standard such as ISO/IEC 17025 and a certificate number. The absence of an accreditation line does not erase the analytical result, and the presence of a logo does not add tests that are not listed. Read the words that are actually on the page.",
        ],
      },
      {
        heading: "The result is the number the method printed",
        paragraphs: [
          "Most peptide certificates lead with a chromatographic purity figure. In high-performance liquid chromatography, that figure is often an area percent: the area of the main peak divided by the summed area of the peaks the method integrated, multiplied by 100. United States Pharmacopeia General Chapter <621> describes chromatographic practice, including how peaks are measured. An area percent is meaningful only for the chromatogram and the integration rules that produced it.",
          "Write down the method name next to the number. A result that says HPLC, with a column, a wavelength, and a run time, is not the same statement as a result that says LC-MS. If the certificate lists several tests, each test has its own result. A single bold percentage on the first page does not replace a table that shows assay, residual solvents, water, or endotoxin when those rows exist. If those rows do not exist, the certificate did not report them.",
        ],
      },
      {
        heading: "Match the PDF to the vial you received",
        paragraphs: [
          "On the ResearchPX [documents library](/documents/), each posted PDF is a supplier certificate for the compound and size named on that report. The purity figure shown beside a catalog size is the number printed on that report. The library also states the practical comparison: the certificate should name the same compound, the same size, and the same lot or batch number as the vial. A report for a different size is not treated as a match.",
          "Some vial photographs on the site show a label that includes a lot number or the words on the label. The documents page states that the PDF is the certificate and that the label is not the COA. Use the PDF for the analytical result. Use the vial for the lot number you actually received. If those two identifiers disagree, the certificate you are holding is not the certificate for that vial.",
        ],
      },
      {
        heading: "What a careful reading does not assume",
        paragraphs: [
          "ICH Q2(R1) describes how an analytical procedure can be validated for characteristics such as specificity, accuracy, and precision. A COA that prints a percentage does not, by itself, include that validation package. You can see the result. You usually cannot see the full method validation, the chromatogram at full scale, or the integration parameters unless the laboratory attached them. Asking for those attachments is a separate step, described in the note on verifying a third-party certificate.",
          "FDA's 2015 guidance on analytical procedures and methods validation explains what sponsors document when they use an analytical procedure for a drug or biologic. A research-material COA is a different document. The guidance is still a useful checklist of questions: was the procedure specific for the analyte, and was the result reported with the procedure that generated it? Those questions are about the report in front of you. They are not a claim that a research peptide has been reviewed as a finished drug.",
        ],
      },
      {
        heading: "A short reading order",
        paragraphs: [
          "Read the laboratory name and the report date. Read the compound name, the mass or fill, and the lot or batch number. Read each test name and the number printed beside it, including the method if one is named. Then set the PDF next to the vial and compare compound, size, and lot. Only after that comparison does the printed percentage describe the container in your hand.",
          "If a field you need is missing, the honest record is that the field is missing. Do not fill it in from a different lot, a different size, or a product page. The ResearchPX documents page is the place where posted supplier certificates are collected. A lot that is not posted is a lot without a posted certificate, not a lot that inherits a neighbor's report.",
        ],
      },
    ],
  }),
];
