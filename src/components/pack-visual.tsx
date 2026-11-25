function tightSrc(src: string) {
  if (src.includes("/images/vial-tight/")) return src;
  return src.replace("/images/", "/images/vial-tight/");
}

function Vial({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <img
      src={tightSrc(src)}
      alt={alt}
      width={607}
      height={1343}
      decoding="async"
      className={className}
    />
  );
}

/** Real vial photo, cropped tight and repeated. Not an illustration. */
export function PackVisual({ src, alt, count }: { src: string; alt: string; count: 1 | 2 | 3 }) {
  if (count === 1) {
    return (
      <div className="flex h-full w-full items-end justify-center">
        <Vial src={src} alt={alt} className="h-full w-auto max-w-full object-contain object-bottom" />
      </div>
    );
  }
  if (count === 2) {
    return (
      <div className="flex h-full w-full items-end justify-center">
        <Vial src={src} alt="" className="h-full w-auto max-w-[54%] object-contain object-bottom" />
        <Vial src={src} alt={alt} className="-ml-1 h-full w-auto max-w-[54%] object-contain object-bottom" />
      </div>
    );
  }
  return (
    <div className="relative h-full w-full">
      <Vial src={src} alt="" className="absolute bottom-0 left-0 h-[86%] w-[58%] object-contain object-bottom" />
      <Vial
        src={src}
        alt={alt}
        className="absolute bottom-0 left-1/2 z-10 h-full w-[66%] -translate-x-1/2 object-contain object-bottom"
      />
      <Vial src={src} alt="" className="absolute right-0 bottom-0 h-[86%] w-[58%] object-contain object-bottom" />
    </div>
  );
}

/** Placeholder kit until a photographed ResearchPX box exists. Uses the real vial. */
export function KitThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative block h-20 w-28 shrink-0">
      <span className="absolute inset-y-1 left-0 w-[4.25rem] rounded-sm bg-[#1b4a38] shadow-sm">
        <span className="absolute top-2 left-2 text-xs font-semibold tracking-wide text-white">RPX</span>
        <span className="absolute bottom-2 left-2 text-[11px] text-white/80">10</span>
      </span>
      <Vial src={src} alt={alt} className="absolute right-0 bottom-0 z-10 h-[4.5rem] w-auto object-contain object-bottom" />
    </span>
  );
}
