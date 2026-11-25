import { BottleImage } from "@/components/bottle-image";

/** Real vial photo, repeated. Not an illustration. */
export function PackVisual({ src, alt, count }: { src: string; alt: string; count: 1 | 2 | 3 }) {
  if (count === 1) {
    return <BottleImage src={src} alt={alt} sizes="96px" className="mx-auto h-16 w-10 object-contain sm:h-24 sm:w-16" />;
  }
  if (count === 2) {
    return (
      <div className="flex h-16 items-end justify-center sm:h-24">
        <BottleImage src={src} alt="" sizes="72px" className="h-16 w-9 object-contain sm:h-24 sm:w-14" />
        <BottleImage src={src} alt={alt} sizes="72px" className="h-16 w-9 object-contain sm:h-24 sm:w-14" />
      </div>
    );
  }
  return (
    <div className="relative mx-auto h-20 w-16">
      <BottleImage src={src} alt="" sizes="64px" className="absolute bottom-0 left-0 h-16 w-11 object-contain" />
      <BottleImage
        src={src}
        alt={alt}
        sizes="80px"
        className="absolute bottom-0 left-1/2 z-10 h-20 w-12 -translate-x-1/2 object-contain"
      />
      <BottleImage src={src} alt="" sizes="64px" className="absolute right-0 bottom-0 h-16 w-11 object-contain" />
    </div>
  );
}

/** Placeholder kit until a photographed ResearchPX box exists. Uses the real vial. */
export function KitThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative block h-14 w-[4.5rem] shrink-0">
      <span className="absolute top-1 bottom-1 left-0 w-11 rounded-[3px] bg-[#1b4a38] shadow-sm">
        <span className="absolute inset-x-1 top-1 font-mono text-[7px] tracking-wide text-white/80">RPX</span>
      </span>
      <BottleImage src={src} alt={alt} sizes="48px" className="absolute right-0 bottom-0 z-10 h-12 w-8 object-contain" />
    </span>
  );
}
