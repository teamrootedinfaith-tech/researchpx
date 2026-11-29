/** US 10-digit numbers become +1. A leading + keeps that country code. Returns "" when the number is not valid E.164. */
export function normalizePhone(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("+")) {
    const digits = trimmed.slice(1).replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15 || digits.startsWith("0")) return "";
    return `+${digits}`;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+1${digits.slice(1)}`;
  return "";
}

export function phoneError(input: string) {
  if (!input.trim()) return "Enter a phone number.";
  if (!normalizePhone(input)) {
    return "Enter a valid phone number. US numbers can be 10 digits. International numbers start with + and a country code.";
  }
  return "";
}
