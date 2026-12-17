import { compareSavings } from "@/lib/compare-at";

const solidPhoto: Record<string, string> = {
  "px-3-rt": "/images/solid/solid-px-3-rt.webp",
  "px-2-tz": "/images/solid/solid-px-2-tz.webp",
  klow: "/images/solid/solid-klow.webp",
  glow: "/images/solid/solid-glow.webp",
  wolverine: "/images/solid/solid-wolverine.webp",
  "nad-plus": "/images/solid/solid-nad-plus.webp",
  "ghk-cu": "/images/solid/solid-ghk-cu.webp",
  "px-h20": "/images/solid/solid-px-h20.webp",
};

export function vialPhoto(slug: string, fallback: string) {
  return solidPhoto[slug] ?? fallback;
}

export function vialTiles(slug: string, purity: string | null) {
  if (slug === "px-h20" || !purity) return ["Laboratory Diluent", "Ships From USA", "Ships Within 24h"];
  const figure = purity.endsWith("%") ? purity : `${purity}%`;
  return [`${figure} Purity`, "3rd-Party Tested", "Ships From USA"];
}

export function SalePill({ percent }: { percent: number | null | undefined }) {
  if (percent == null || percent <= 0) return null;
  return (
    <div className="pointer-events-none absolute inset-x-[4%] bottom-[3%] flex items-center">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#087a43] px-2.5 py-1.5 text-[clamp(10px,2.6vw,13px)] font-extrabold tracking-wide text-white">
        <i className="size-1.5 rounded-full bg-white" />
        {percent}% OFF
      </span>
    </div>
  );
}

export function VialArt({
  slug,
  src,
  alt,
  purity,
  percent,
  priority = false,
}: {
  slug: string;
  src: string;
  alt: string;
  purity: string | null;
  percent: number | null;
  priority?: boolean;
}) {
  const tiles = vialTiles(slug, purity);
  return (
    <div className="@container relative h-full w-full bg-[#e2f0e8]">
      <img
        src={src}
        alt={alt}
        width={1080}
        height={1080}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className="absolute top-[4%] left-[3%] h-[70%] w-[54%] object-contain object-left"
      />
      <ul className="absolute top-[5%] right-[3%] bottom-[18%] flex w-[40%] flex-col justify-between gap-1">
        {tiles.map((tile) => (
          <li key={tile} className="grid flex-1 place-items-center rounded-xl bg-[#087a43] px-1.5 text-center text-[clamp(10px,2.4vw,15px)] leading-[1.15] font-extrabold text-white">
            {tile}
          </li>
        ))}
      </ul>
      <SalePill percent={percent} />
    </div>
  );
}

export function salePercentFor(price: number | null, compareCents: number | null | undefined) {
  if (price == null) return null;
  return compareSavings(price, compareCents)?.percent ?? null;
}
