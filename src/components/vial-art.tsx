import { compareSavings } from "@/lib/compare-at";
import { getOption } from "@/lib/catalog";

const studioPhoto: Record<string, string> = {
  "px-3-rt": "/images/studio-vials/px-3-rt.webp",
  "px-2-tz": "/images/studio-vials/px-2-tz.webp",
  klow: "/images/studio-vials/klow.webp",
  glow: "/images/studio-vials/glow.webp",
  wolverine: "/images/studio-vials/wolverine.webp",
  "nad-plus": "/images/studio-vials/nad-plus.webp",
  "ghk-cu": "/images/studio-vials/ghk-cu.webp",
  "px-h20": "/images/studio-vials/px-h20.webp",
  "aod-9604": "/images/studio-vials/aod-9604.webp",
  "bpc-157": "/images/studio-vials/bpc-157.webp",
  "cagri-sema-blend": "/images/studio-vials/cagri-sema-blend.webp",
  cagrilitide: "/images/studio-vials/cagrilitide.webp",
  "cjc-1295-no-dac-ipamorelin": "/images/studio-vials/cjc-1295-no-dac-ipamorelin.webp",
  "cjc-1295-with-dac": "/images/studio-vials/cjc-1295-with-dac.webp",
  dsip: "/images/studio-vials/dsip.webp",
  epithalon: "/images/studio-vials/epithalon.webp",
  "igf1-lr3": "/images/studio-vials/igf1-lr3.webp",
  ipamorelin: "/images/studio-vials/ipamorelin.webp",
  kpv: "/images/studio-vials/kpv.webp",
  "melanotan-2": "/images/studio-vials/melanotan-2.webp",
  "mots-c": "/images/studio-vials/mots-c.webp",
  oxytocin: "/images/studio-vials/oxytocin.webp",
  "pt-141": "/images/studio-vials/pt-141.webp",
  "px-1-sm": "/images/studio-vials/px-1-sm.webp",
  selank: "/images/studio-vials/selank.webp",
  semax: "/images/studio-vials/semax.webp",
  sermorelin: "/images/studio-vials/sermorelin.webp",
  "ss-31": "/images/studio-vials/ss-31.webp",
  "ta-1": "/images/studio-vials/ta-1.webp",
  "tb-500": "/images/studio-vials/tb-500.webp",
  tesamorelin: "/images/studio-vials/tesamorelin.webp",
};

const face = "var(--font-archivo), Archivo, sans-serif";

export function hasStudioVial(slug: string) {
  return slug in studioPhoto;
}

export function vialPhoto(slug: string, fallback: string) {
  return studioPhoto[slug] ?? fallback;
}

export function listedImage(sku: string, fallback: string) {
  const match = getOption(sku);
  if (!match) return fallback;
  return vialPhoto(match.product.slug, fallback);
}

type TileIcon = "flask" | "doc" | "pin" | "drop" | "clock";

function tilesFor(slug: string, purity: string | null): { icon: TileIcon; lines: [string, string] }[] {
  if (slug === "px-h20") {
    return [
      { icon: "drop", lines: ["Laboratory", "Diluent"] },
      { icon: "pin", lines: ["Ships From", "USA"] },
      { icon: "clock", lines: ["Ships Within", "24h"] },
    ];
  }
  const figure = purity ? (purity.endsWith("%") ? purity : `${purity}%`) : "99%";
  return [
    { icon: "flask", lines: [figure, "Purity"] },
    { icon: "doc", lines: ["3rd-Party", "Tested"] },
    { icon: "pin", lines: ["Ships From", "USA"] },
  ];
}

function TileIconMark({ icon }: { icon: TileIcon }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#fff",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    style: { width: "7cqw", height: "7cqw", flex: "none" },
  };
  if (icon === "flask") {
    return (
      <svg {...props}>
        <path d="M9 3h6v6l4 8a3 3 0 0 1-2.7 4H7.7A3 3 0 0 1 5 17l4-8z" />
        <path d="M8 3h8" />
        <path d="m9.5 15.5 1.8 1.8 3.4-3.6" />
      </svg>
    );
  }
  if (icon === "doc") {
    return (
      <svg {...props}>
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v4h4" />
        <path d="m9.5 14 2 2 3.5-4" />
      </svg>
    );
  }
  if (icon === "drop") {
    return (
      <svg {...props}>
        <path d="M12 3.2s5.4 6.1 5.4 9.7a5.4 5.4 0 0 1-10.8 0c0-3.6 5.4-9.7 5.4-9.7z" />
      </svg>
    );
  }
  if (icon === "clock") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4.5l3 1.8" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.3" />
    </svg>
  );
}

export function SalePill({ percent }: { percent: number | null | undefined }) {
  if (percent == null || percent <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "3.67cqw",
        bottom: "3.33cqw",
        height: "9.83cqw",
        display: "flex",
        alignItems: "center",
        background: "#fff",
        borderRadius: 999,
        padding: "0.83cqw 4.33cqw 0.83cqw 0.83cqw",
        gap: "2.5cqw",
        boxShadow: "0 1.17cqw 2.83cqw rgba(8,60,34,.16)",
        fontFamily: face,
      }}
    >
      <span
        style={{
          height: "8.17cqw",
          borderRadius: 999,
          background: "#087a43",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: "1.33cqw",
          padding: "0 3cqw",
          fontWeight: 800,
          fontSize: "3.33cqw",
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
        }}
      >
        <i style={{ width: "1.5cqw", height: "1.5cqw", borderRadius: "50%", background: "#fff", display: "block" }} />
        NEW YEAR SALE
      </span>
      <span style={{ fontWeight: 800, fontSize: "4cqw", color: "#0e1712", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>
        {percent}% OFF <em style={{ fontStyle: "normal", color: "#087a43" }}>Storewide</em>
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
  const tiles = tilesFor(slug, purity);
  return (
    <div
      className="@container"
      style={{ position: "relative", width: "100%", height: "100%", background: "#e2f0e8", containerType: "inline-size", overflow: "hidden" }}
    >
      <img
        src={src}
        alt={alt}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div style={{ position: "absolute", right: "3.67cqw", top: "11.67cqw", width: "26.5cqw", display: "flex", flexDirection: "column", gap: "2.17cqw" }}>
        {tiles.map((tile) => (
          <div
            key={tile.lines.join("-")}
            style={{
              height: "20.83cqw",
              borderRadius: "3.33cqw",
              background: "#087a43",
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "1.5cqw",
              boxShadow: "0 1.17cqw 2.5cqw rgba(8,90,50,.16)",
              border: "0.25cqw solid rgba(255,255,255,.18)",
            }}
          >
            <TileIconMark icon={tile.icon} />
            <span style={{ fontFamily: face, fontWeight: 800, fontSize: "3.67cqw", lineHeight: "4cqw", textAlign: "center", letterSpacing: "-0.01em" }}>
              {tile.lines[0]}
              <br />
              {tile.lines[1]}
            </span>
          </div>
        ))}
      </div>
      <SalePill percent={percent} />
    </div>
  );
}

export function salePercentFor(price: number | null, compareCents: number | null | undefined) {
  if (price == null) return null;
  return compareSavings(price, compareCents)?.percent ?? null;
}
