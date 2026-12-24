const PAYER_PREFIX = "Paying from: ";
const NOTES_PREFIX = "Notes: ";

export type CheckoutNotes = {
  payerName: string;
  notes: string;
};

/** Store optional Zelle payer name and order notes in the existing organization field. */
export function encodeCheckoutNotes(input: { payerName?: string; notes?: string }) {
  const payerName = input.payerName?.trim() ?? "";
  const notes = input.notes?.trim() ?? "";
  const lines: string[] = [];
  if (payerName) lines.push(`${PAYER_PREFIX}${payerName}`);
  if (notes) lines.push(`${NOTES_PREFIX}${notes}`);
  return lines.join("\n");
}

export function decodeCheckoutNotes(value: string | null | undefined): CheckoutNotes {
  const raw = value?.trim() ?? "";
  if (!raw) return { payerName: "", notes: "" };
  let payerName = "";
  let notes = "";
  for (const line of raw.split("\n")) {
    if (line.startsWith(PAYER_PREFIX)) payerName = line.slice(PAYER_PREFIX.length).trim();
    else if (line.startsWith(NOTES_PREFIX)) notes = line.slice(NOTES_PREFIX.length).trim();
  }
  if (!payerName && !notes && !raw.startsWith(PAYER_PREFIX) && !raw.startsWith(NOTES_PREFIX)) {
    return { payerName: "", notes: raw };
  }
  return { payerName, notes };
}

export function checkoutNotesLabel(value: string | null | undefined) {
  const decoded = decodeCheckoutNotes(value);
  return decoded;
}
