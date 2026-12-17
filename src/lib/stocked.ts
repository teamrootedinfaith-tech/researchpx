/** The only SKUs Rob is selling. Everything else stays out of the in-stock grids. */
export const stockedSlugs = ["px-3-rt", "px-2-tz", "klow", "glow", "wolverine", "nad-plus", "ghk-cu", "px-h20"] as const;

export function isStocked(slug: string) {
  return (stockedSlugs as readonly string[]).includes(slug);
}
