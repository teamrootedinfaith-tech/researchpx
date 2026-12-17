import { moneyExact } from "@/lib/catalog";
import { saleCompareCents, salePercent } from "@/lib/sale-price";

/** Storewide sale. The number shown is the current selling price; compare-at is exactly twice that. */
export function ComparePrice({ price, className = "", prefix = "" }: { price: number; compareCents?: number | null; className?: string; prefix?: string }) {
  const percent = price > 0 ? salePercent(price) : null;
  const compare = price > 0 ? saleCompareCents(price) / 100 : null;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <b className="font-extrabold tracking-tight">{prefix}{moneyExact(price)}</b>
      {percent != null && compare != null ? (
        <>
          <s className="text-[0.72em] font-medium text-[#8a9690]">{moneyExact(compare)}</s>
          <span className="rounded-full bg-[#e9f4ee] px-2 py-0.5 text-[11px] font-bold tracking-normal text-[#065c33] normal-case">Save {percent}%</span>
        </>
      ) : null}
    </span>
  );
}
