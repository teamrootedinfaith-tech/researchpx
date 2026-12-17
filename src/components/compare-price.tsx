import { moneyExact } from "@/lib/catalog";
import { compareSavings } from "@/lib/compare-at";

/** Compare-at comes from the inventory row. No badge when it is blank or not above the selling price. */
export function ComparePrice({
  price,
  compareCents,
  className = "",
  prefix = "",
}: {
  price: number;
  compareCents?: number | null;
  className?: string;
  prefix?: string;
}) {
  const save = compareSavings(price, compareCents);
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      <b className="font-extrabold tracking-tight">{prefix}{moneyExact(price)}</b>
      {save ? (
        <>
          <s className="text-[0.72em] font-medium text-[#8a9690]">{moneyExact(save.compareCents / 100)}</s>
          <span className="rounded-full bg-[#e9f4ee] px-2 py-0.5 text-[11px] font-bold tracking-normal text-[#065c33] normal-case">Save {save.percent}%</span>
        </>
      ) : null}
    </span>
  );
}
