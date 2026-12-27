"use client";

import { b1g3Progress } from "@/lib/quote";

export function B1g3Progress({ eligibleVialCount, empty }: { eligibleVialCount: number; empty: boolean }) {
  if (empty) return null;
  const progress = b1g3Progress(eligibleVialCount);
  const ratio = progress.unlocked ? 1 : Math.min(1, eligibleVialCount / 4);
  const vialWord = progress.needed === 1 ? "vial" : "vials";

  return (
    <div className="mx-4 mb-2 shrink-0 rounded-[14px] bg-[#f2f8f5] px-3.5 pt-3 pb-[13px]" data-testid="b1g3-progress">
      {progress.unlocked ? (
        <p className="text-[13.5px] leading-tight font-semibold text-[#087a43]">
          ✓ Buy 1, Get 3 Free unlocked — {progress.freeVialCount} vials FREE!
        </p>
      ) : (
        <p className="text-[13.5px] leading-tight text-[#2b3832]">
          Add {progress.needed} more peptide {vialWord} to unlock 3 FREE
        </p>
      )}
      {progress.unlocked && progress.needed > 0 ? (
        <p className="mt-1 text-[12.5px] text-[#4d6558]">
          Add {progress.needed} more to unlock 3 more free
        </p>
      ) : null}
      <div
        className="mt-2.5 h-[5px] overflow-hidden rounded-full bg-[#dcebe3]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-label={
          progress.unlocked
            ? `Buy 1, Get 3 Free unlocked, ${progress.freeVialCount} vials free`
            : `Add ${progress.needed} more peptide ${vialWord} to unlock 3 FREE`
        }
      >
        <div className="h-full rounded-full bg-[#087a43] transition-[width] duration-300 ease-out" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function B1g3DiscountRow({ freeVialCount, discount }: { freeVialCount: number; discount: number }) {
  if (freeVialCount < 1 || discount <= 0) return null;
  return (
    <p className="flex items-baseline justify-between text-[14.5px] text-[#087a43]">
      <span>Buy 1, Get 3 Free ({freeVialCount} free vials)</span>
      <span className="font-semibold tabular-nums">−${discount.toFixed(2)}</span>
    </p>
  );
}

export function FreePill({ freeVials, vials }: { freeVials: number; vials: number }) {
  if (freeVials < 1) return null;
  const label = freeVials >= vials ? "FREE" : `${freeVials} FREE`;
  return (
    <span className="inline-flex items-center rounded-full bg-[#087a43] px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white">
      {label}
    </span>
  );
}
