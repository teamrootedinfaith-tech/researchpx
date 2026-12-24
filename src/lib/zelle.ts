/** Zelle recipient details shown on confirmation and in the order email. */
export function zelleRecipientName() {
  return process.env.ZELLE_RECIPIENT_NAME?.trim() || "Robert Krzak";
}

export function zelleRecipientPhone() {
  return process.env.ZELLE_RECIPIENT_PHONE?.trim() || "708-267-3394";
}

/** Digits only, so a bank app can paste the number cleanly. */
export function zellePhoneDigits(phone = zelleRecipientPhone()) {
  return phone.replace(/\D/g, "");
}

export function moneyDue(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function zelleAmountCopy(amount: number) {
  return amount.toFixed(2);
}

export const zelleExpiryCopy = "We verify your Zelle payment and ship within 24 hours. Unpaid orders expire after 7 days.";
export const zelleMemoWarning = "Do not write product names or anything else in the note — just the order number.";
