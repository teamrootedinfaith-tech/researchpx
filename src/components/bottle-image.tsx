export function BottleImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const small = src.includes("/images/w720/") ? src : src.replace("/images/", "/images/w720/");
  const full = src.includes("/images/w720/") ? src.replace("/images/w720/", "/images/") : src;
  return (
    <img
      src={small}
      srcSet={`${small} 720w, ${full} 1400w`}
      sizes={sizes}
      alt={alt}
      width={1080}
      height={1080}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={className}
    />
  );
}
