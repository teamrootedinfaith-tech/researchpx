import { moneyExact } from "@/lib/catalog";
import { compareSavings } from "@/lib/compare-at";

export function ComparePrice({ price, compareCents, className = "" }: { price: number; compareCents?: number | null; className?: string }) {
  const save = compareSavings(price, compareCents);
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      {save ? <s className="text-[0.72em] font-medium text-[#a3a8a5]">{moneyExact(save.compareCents / 100)}</s> : null}
      <span>{moneyExact(price)}</span>
      {save ? <span className="rounded-full bg-[#2bf28a] px-2 py-0.5 text-[11px] font-extrabold tracking-normal text-[#031a0e] normal-case">Save {moneyExact(save.saved)}</span> : null}
    </span>
  );
}
