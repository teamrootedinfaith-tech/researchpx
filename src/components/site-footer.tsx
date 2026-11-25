import { EligibilityReset } from "@/components/eligibility-reset";
import { site } from "@/config";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[1380px] gap-8 px-5 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:px-10">
        <div>
          <p className="text-2xl font-semibold tracking-tight">
            Research<span className="text-[#1a5c3a]">PX</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Materials for laboratory research. Not for human or veterinary use, diagnosis, treatment, or personal
            consumption. Ordering is limited to adults.
          </p>
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2 text-sm">
          <Link href="/catalog/" className="hover:underline">
            Catalog
          </Link>
          <Link href="/documents/" className="hover:underline">
            Lot documents
          </Link>
          <Link href="/shipping/" className="hover:underline">
            Shipping and returns
          </Link>
          <Link href="/help/" className="hover:underline">
            Customer care
          </Link>
          <Link href="/research-policy/" className="hover:underline">
            Research policy
          </Link>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <p>{site.domainLabel}</p>
          <Link href="/cart/" className="hover:underline">
            Your cart
          </Link>
          <EligibilityReset />
          <p className="text-muted-foreground">Cards use Stripe when keys are set. Bank and crypto stay pending.</p>
        </div>
      </div>
    </footer>
  );
}
