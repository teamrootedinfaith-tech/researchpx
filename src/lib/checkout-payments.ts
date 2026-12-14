/**
 * Shared by the checkout Elements group and the PaymentIntent.
 * Link, Klarna, Amazon Pay, and the Link bank promo are not offered.
 */
export const checkoutPaymentMethodTypes = ["card", "cashapp", "crypto"] as const;
