/** One order-number source for the database, the confirmation page, and the email subject. */
export function createOrderNumber(now = new Date()) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RPX-${day}-${suffix}`;
}

export function orderConfirmationSubject(orderNumber: string) {
  return `Order ${orderNumber} confirmed — your COAs are attached`;
}
