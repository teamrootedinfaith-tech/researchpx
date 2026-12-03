import Link from "next/link";

export function SectionHeader({
  as = "h2",
  eyebrow,
  title,
  sub,
  href,
  linkLabel,
  className = "",
  id,
}: {
  as?: "h1" | "h2";
  eyebrow?: string;
  title: string;
  sub?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  id?: string;
}) {
  const Tag = as;
  const size = as === "h1" ? "text-[34px] leading-[1.05] md:text-5xl" : "text-2xl leading-tight md:text-3xl";
  return (
    <header className={`max-md:text-center ${className}`}>
      {eyebrow ? <p className="text-[13px] font-medium tracking-[0.14em] text-[#4d6558]">{eyebrow}</p> : null}
      <Tag id={id} className={`${eyebrow ? "mt-2" : ""} ${size} font-bold tracking-tight text-balance`}>{title}</Tag>
      {sub ? <p className="mt-2 text-base text-[#3e574c]">{sub}</p> : null}
      {href && linkLabel ? (
        <Link href={href} className="mt-2 inline-flex min-h-11 items-center text-base underline underline-offset-4">
          {linkLabel}
        </Link>
      ) : null}
    </header>
  );
}
