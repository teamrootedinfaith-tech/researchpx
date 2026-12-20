import { EligibilityReset } from "@/components/eligibility-reset";
import Link from "next/link";

const columns = [
  { title: "Shop", links: [["/catalog/", "Catalog"], ["/membership/", "Membership"], ["/lab-results/", "Lab results"], ["/cart/", "Your cart"]] },
  { title: "Help", links: [["/shipping/", "Shipping"], ["/help/", "Help"], ["/blog/", "Blog"], ["/partners/", "Partners"]] },
  { title: "Legal", links: [["/terms/", "Terms"], ["/privacy/", "Privacy"], ["/research-policy/", "Research use"]] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e6e1d8] bg-[#f4f9f6] pb-[env(safe-area-inset-bottom)] text-[#0e1712]">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5 text-[21px] font-extrabold tracking-tight">
              <img src="/brand/px-mark.png" alt="" width={34} height={34} className="size-[34px] rounded-lg" />
              <span>Research<span className="text-[#087a43]">PX</span></span>
            </Link>
            <p className="mt-3 max-w-[280px] text-sm leading-relaxed text-[#56655c]">
              Independently 3rd-party tested research peptides. Support: contact@researchpx.com
            </p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-bold tracking-[0.1em] text-[#56655c] uppercase">{column.title}</h2>
              {column.links.map(([href, label]) => (
                <Link key={href} href={href} className="flex min-h-10 items-center font-medium">
                  {label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e1d8] pt-4 text-[12.5px] text-[#56655c]">
          <span>© 2026 researchpx.com · Card payments are processed by Stripe.</span>
          <span className="font-bold tracking-wide text-[#0e1712]">For research use only · 21+</span>
          <EligibilityReset />
        </div>
      </div>
    </footer>
  );
}
