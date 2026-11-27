import { getOption } from "@/lib/catalog";
import { roundMoney } from "@/lib/commerce";
import { baseSku, vialCount } from "@/lib/packs";

/** Extra off the selected 1, 2, or 3 vial pack. Not applied to a box of 10. */
export const subscribeDiscount = 0.1;

export const cadences = [
  { id: "month", label: "Every month", months: 1 },
  { id: "2month", label: "Every 2 months", months: 2 },
  { id: "3month", label: "Every 3 months", months: 3 },
] as const;

export type Cadence = (typeof cadences)[number]["id"];

/** These singles lose margin once free shipping and the bank discount stack on a subscription. */
const noSubscribeSkus = new Set(["TB-500_10mg", "Selank_5mg"]);

export function isCadence(value: unknown): value is Cadence {
  return value === "month" || value === "2month" || value === "3month";
}

export function cadenceLabel(cadence: Cadence) {
  return cadences.find((item) => item.id === cadence)?.label ?? "Every month";
}

export function cadenceMonths(cadence: Cadence) {
  return cadences.find((item) => item.id === cadence)?.months ?? 1;
}

export function subscribeUnitPrice(listPrice: number) {
  return roundMoney(listPrice * (1 - subscribeDiscount));
}

export function canSubscribe(sku: string) {
  const match = getOption(sku);
  if (!match || match.option.price == null) return false;
  if (vialCount(match.option.pack) >= 10) return false;
  if (noSubscribeSkus.has(baseSku(sku))) return false;
  return true;
}
