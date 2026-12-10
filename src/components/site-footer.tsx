import { EligibilityReset } from "@/components/eligibility-reset";
import { site } from "@/config";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/12 bg-[#0a0a0a] pb-[env(safe-area-inset-bottom)] text-white">
      <div className="mx-auto grid w-full max-w-[1380px] gap-8 px-5 py-10 md:grid-cols-[1.2fr_1fr_1fr] md:px-10">
        <div className="max-md:text-center">
          <p className="text-2xl font-semibold tracking-tight">
            Research<span className="text-[#2bf28a]">PX</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground max-md:mx-auto">
            Trusted Reference-grade research compounds. Independently tested. Discreetly delivered. For laboratory research use only.
          </p>
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2 text-sm max-md:text-center">
          <Link href="/catalog/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Catalog
          </Link>
          <Link href="/membership/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Membership
          </Link>
          <Link href="/documents/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            COA library
          </Link>
          <Link href="/shipping/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Shipping
          </Link>
          <Link href="/help/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Help
          </Link>
          <Link href="/blog/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Blog
          </Link>
          <Link href="/partners/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Partners
          </Link>
          <Link href="/terms/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Terms
          </Link>
          <Link href="/privacy/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Privacy
          </Link>
          <Link href="/research-policy/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Research use
          </Link>
        </nav>
        <div className="grid content-start gap-2 text-sm max-md:text-center">
          <p>{site.domainLabel}</p>
          <Link href="/cart/" className="flex min-h-11 items-center hover:underline max-md:justify-center">
            Your cart
          </Link>
          <EligibilityReset />
          <p className="text-muted-foreground">Card payments are processed by Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
