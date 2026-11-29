/** Checkout is allowed with an incomplete profile. Other destinations still finish the account first. */
export function afterGoogleDestination(next: string, profileComplete: boolean) {
  if (profileComplete || next === "/checkout/") return next;
  return `/account/finish/?next=${encodeURIComponent(next)}`;
}
