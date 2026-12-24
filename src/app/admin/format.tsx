import { moneyExact } from "@/lib/catalog";

export function moneyCents(cents: number) {
  return moneyExact(cents / 100);
}

export function phoenixStamp(value: Date | string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Phoenix",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function noticeText(notice: string | undefined) {
  if (notice === "sent") return "Shipment saved. Shipping email sent.";
  if (notice === "already") return "Shipment saved. Shipping email was already sent.";
  if (notice === "unconfigured" || notice === "saved") return "Shipment saved. Shipping email was not sent.";
  if (notice === "missing") return "Enter a carrier and a tracking number.";
  if (notice === "stock") return "Inventory saved.";
  if (notice === "invalid") return "That count could not be saved.";
  if (notice === "compare") return "Compare-at must be blank or greater than the price.";
  if (notice === "price") return "Price must be a positive number.";
  if (notice === "paid") return "Payment marked as received.";
  if (notice === "already-paid") return "This order was already marked paid.";
  if (notice === "unpaid") return "Only pending Zelle, bank, or crypto orders can be marked paid here.";
  return "";
}
