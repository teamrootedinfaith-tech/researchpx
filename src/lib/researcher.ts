export const researcherTypes = [
  "Academic/University",
  "Independent researcher",
  "Biotech/Pharma company",
  "Clinical/Contract lab",
  "Other",
] as const;

export type ResearcherType = (typeof researcherTypes)[number];

export function isResearcherType(value: string): value is ResearcherType {
  return (researcherTypes as readonly string[]).includes(value);
}
