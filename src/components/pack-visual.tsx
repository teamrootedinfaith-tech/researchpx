function Vial({ src, alt, className }: { src: string; alt: string; className: string }) {
  const small = src.includes("/images/w720/") ? src : src.replace("/images/", "/images/w720/");
  return (
    <img
      src={small}
      alt={alt}
      width={1080}
      height={1080}
      decoding="async"
      loading="lazy"
      fetchPriority="low"
      className={className}
    />
  );
}

const bundleVersion = "20261203";

function bundleSources(src: string, count: 2 | 3) {
  const file = (src.split("?")[0].split("/").pop() ?? "").replace(/\.webp$/i, "");
  const query = `v=${bundleVersion}`;
  return {
    small: `/images/w720/bundles/${file}_x${count}.webp?${query}`,
    full: `/images/bundles/${file}_x${count}.webp?${query}`,
  };
}

/** 1 vial uses the catalog photo. 2 and 3 use a square composite of that vial. */
export function PackVisual({ src, alt, count }: { src: string; alt: string; count: 1 | 2 | 3 }) {
  if (count === 1) {
    return (
      <div className="aspect-square w-full">
        <Vial src={src} alt={alt} className="h-full w-full object-contain object-center" />
      </div>
    );
  }
  const { small, full } = bundleSources(src, count);
  return (
    <div className="aspect-square w-full">
      <img
        src={small}
        srcSet={`${small} 720w, ${full} 1080w`}
        sizes="(max-width: 768px) 30vw, 180px"
        alt={alt}
        width={1080}
        height={1080}
        decoding="async"
        loading="lazy"
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
}

/** Placeholder kit until a photographed ResearchPX box exists. Uses the real vial. */
export function KitThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative block aspect-square size-20 shrink-0">
      <span className="absolute inset-y-1 left-0 w-[4.25rem] rounded-sm bg-[#1b4a38] shadow-sm">
        <span className="absolute top-2 left-2 text-xs font-semibold tracking-wide text-white">RPX</span>
        <span className="absolute bottom-2 left-2 text-[11px] text-white/80">10</span>
      </span>
      <Vial src={src} alt={alt} className="absolute right-0 bottom-0 z-10 h-[4.5rem] w-auto object-contain object-bottom" />
    </span>
  );
}
