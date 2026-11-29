const carriers: Record<string, (tracking: string) => string> = {
  ups: (tracking) => `https://www.ups.com/track?tracknum=${encodeURIComponent(tracking)}`,
  usps: (tracking) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(tracking)}`,
  fedex: (tracking) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(tracking)}`,
  dhl: (tracking) => `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${encodeURIComponent(tracking)}`,
};

export function trackingUrl(carrier: string, trackingNumber: string) {
  const tracking = trackingNumber.trim();
  if (!tracking) return null;
  const build = carriers[carrier.trim().toLowerCase()];
  return build ? build(tracking) : null;
}

export function shippingEmailPlan(input: { shippingEmailSentAt: Date | null; emailConfigured: boolean }) {
  if (input.shippingEmailSentAt) return "already" as const;
  if (!input.emailConfigured) return "unconfigured" as const;
  return "send" as const;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildShippingNotice(input: {
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  lines: { name: string; size: string; quantity: number }[];
}) {
  const url = trackingUrl(input.carrier, input.trackingNumber);
  const subject = `Order ${input.orderNumber} shipped`;
  const itemLines = input.lines.map((line) => `${line.name} ${line.size} × ${line.quantity}`);
  const text = [
    `Order ${input.orderNumber} has shipped.`,
    `Carrier: ${input.carrier}`,
    `Tracking: ${input.trackingNumber}`,
    ...(url ? [`Track: ${url}`] : []),
    "",
    "Items",
    ...itemLines,
    "",
    "Research use only. Not for human or veterinary use. 21+.",
  ].join("\n");
  const items = input.lines
    .map(
      (line) =>
        `<tr><td style="padding:6px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#14342f;">${escapeHtml(line.name)} ${escapeHtml(line.size)} × ${line.quantity}</td></tr>`,
    )
    .join("");
  const track = url
    ? `<p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;"><a href="${escapeHtml(url)}" style="color:#1a5c3a;">Track shipment</a></p>`
    : "";
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f8f7;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;">
        <tr><td style="padding:22px 22px 8px;font-family:Arial,Helvetica,sans-serif;font-size:20px;color:#14342f;">Order ${escapeHtml(input.orderNumber)} has shipped.</td></tr>
        <tr><td style="padding:0 22px 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#14342f;">Carrier: ${escapeHtml(input.carrier)}</td></tr>
        <tr><td style="padding:0 22px 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#14342f;">Tracking: ${escapeHtml(input.trackingNumber)}</td></tr>
        <tr><td style="padding:0 22px;">${track}</td></tr>
        <tr><td style="padding:8px 22px 0;"><table role="presentation" width="100%">${items}</table></td></tr>
        <tr><td bgcolor="#e7f3ea" style="padding:12px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#14342f;">Research use only. Not for human or veterinary use. 21+.</td></tr>
      </table>
    </td></tr>
  </table>`;
  return { subject, html, text };
}
