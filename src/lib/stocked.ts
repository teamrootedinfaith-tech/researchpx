/** The only SKUs Rob is selling. Everything else stays out of the in-stock grids. */
export const stockedSlugs = ["px-3-rt", "px-2-tz", "klow", "glow", "wolverine", "nad-plus", "ghk-cu", "px-h20"] as const;

export function isStocked(slug: string) {
  return (stockedSlugs as readonly string[]).includes(slug);
}

/** Printed Accumark purity. PX H20 has no certificate. */
export const stockedPurity: Record<string, string | null> = {
  "px-3-rt": "99.879",
  "px-2-tz": "99.952",
  klow: "99.88",
  glow: "99.93",
  wolverine: "99.72",
  "nad-plus": "99.68",
  "ghk-cu": "99.77",
  "px-h20": null,
};
