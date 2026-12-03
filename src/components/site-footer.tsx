import { EligibilityReset } from "@/components/eligibility-reset";
import { site } from "@/config";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[1380px] gap-8 px-5 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:px-10">
        <div className="max-md:text-center">
          <p className="text-2xl font-semibold tracking-tight">
            Research<span className="text-[#1a5c3a]">PX</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground max-md:mx-auto">
            Trusted Reference-grade research compounds. Independently tested. Discreetly delivered. For laboratory research use only.
          </p>
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2 text-sm max-md:text-center">
          <Link href="/catalog/" className="hover:underline">
            Catalog
          </Link>
          <Link href="/membership/" className="hover:underline">
            Membership
          </Link>
          <Link href="/documents/" className="hover:underline">
            COA library
          </Link>
          <Link href="/shipping/" className="hover:underline">
            Shipping
          </Link>
          <Link href="/help/" className="hover:underline">
            Help
          </Link>
          <Link href="/blog/" className="hover:underline">
            Blog
          </Link>
          <Link href="/partners/" className="hover:underline">
            Partners
          </Link>
          <Link href="/terms/" className="hover:underline">
            Terms
          </Link>
          <Link href="/privacy/" className="hover:underline">
            Privacy
          </Link>
          <Link href="/research-policy/" className="hover:underline">
            Research use
          </Link>
        </nav>
        <div className="grid content-start gap-2 text-sm max-md:text-center">
          <p>{site.domainLabel}</p>
          <Link href="/cart/" className="hover:underline">
            Your cart
          </Link>
          <EligibilityReset />
          <p className="text-muted-foreground">Card payments are processed by Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
