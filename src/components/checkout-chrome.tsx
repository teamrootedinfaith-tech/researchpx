import Link from "next/link";
import type { ReactNode } from "react";

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[15px]">
      <rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </svg>
  );
}

export function CheckoutHeader({ backToCart = false }: { backToCart?: boolean }) {
  return (
    <header className="border-b border-[#e1e8e4] bg-white">
      <div className="mx-auto flex h-[62px] w-full max-w-[1160px] items-center justify-between px-4 md:h-[72px] md:px-8">
        <Link href="/" className="flex items-center gap-2 md:gap-2.5">
          <img src="/brand/px-mark.png" alt="PX" width={38} height={38} className="size-8 rounded-[9px] md:size-[38px] md:rounded-[10px]" />
          <span className="font-[family-name:var(--font-archivo)] text-[20px] font-extrabold tracking-[-0.02em] md:text-[24px]">
            Research<span className="text-[#087a43]">PX</span>
          </span>
        </Link>
        <div className="flex items-center gap-3 md:gap-[22px]">
          {backToCart ? (
            <Link href="/cart/" className="text-[13.5px] font-semibold whitespace-nowrap text-[#243b30] hover:text-[#087a43] md:text-[14.5px]">
              ← Back to cart
            </Link>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ebdf] bg-[#f1f8f4] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#087a43] md:px-[13px] md:py-[7px] md:text-[13.5px]">
            <LockIcon />
            <span className="hidden sm:inline">Secure checkout</span>
            <span className="sm:hidden">Secure</span>
          </span>
        </div>
      </div>
    </header>
  );
}

export function CheckoutFooter() {
  return (
    <footer className="mt-10 border-t border-[#e1e8e4] bg-white md:mt-14">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-start gap-3 px-4 py-[22px] text-[13.5px] text-[#56655c] md:flex-row md:items-center md:justify-between md:px-8 md:py-[26px]">
        <div className="flex flex-wrap items-center gap-[18px]">
          <Link href="/" className="flex items-center gap-2">
            <img src="/brand/px-mark.png" alt="PX" width={28} height={28} className="size-7 rounded-lg" />
            <span className="font-[family-name:var(--font-archivo)] text-[19px] font-extrabold tracking-[-0.02em] text-[#0e1712]">
              Research<span className="text-[#087a43]">PX</span>
            </span>
          </Link>
          <a href="mailto:contact@researchpx.com" className="font-semibold text-[#243b30]">
            contact@researchpx.com
          </a>
        </div>
        <span className="text-[11.5px] font-bold tracking-[0.1em] text-[#087a43] uppercase">For research use only · 21+</span>
      </div>
    </footer>
  );
}

export function CheckoutShell({ backToCart, children }: { backToCart?: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-[#f6f8f7] text-[#0e1712]">
      <CheckoutHeader backToCart={backToCart} />
      <div className="flex-1">{children}</div>
      <CheckoutFooter />
    </div>
  );
}
