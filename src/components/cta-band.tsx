import { SectionHeader } from "@/components/section-header";
import { StoreButton } from "@/components/store-button";
import Link from "next/link";

export function CtaBand({
  title,
  sub,
  href,
  label,
  tone = "sage",
  secondaryHref,
  secondaryLabel,
}: {
  title: string;
  sub?: string;
  href: string;
  label: string;
  tone?: "sage" | "white";
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className={`${tone === "sage" ? "bg-[#f6f7f5]" : "bg-white"} px-6 py-6`}>
      <div className="mx-auto w-full max-w-[720px]">
        <SectionHeader as="h2" title={title} sub={sub} />
        <StoreButton href={href} className="mt-5 md:mx-auto md:max-w-sm">{label}</StoreButton>
        {secondaryHref && secondaryLabel ? (
          <p className="mt-2 text-center">
            <Link href={secondaryHref} className="inline-flex min-h-11 items-center text-base underline underline-offset-4">{secondaryLabel}</Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}
