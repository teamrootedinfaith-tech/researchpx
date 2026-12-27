import { site, socialLinks } from "@/config";
import { moneyExact } from "@/lib/catalog";
import { membershipPriceSummary } from "@/lib/membership";
import { formatOrderDate, orderConfirmationSubject } from "@/lib/order-number";
import { publicSiteUrl } from "@/lib/site-url";
import { moneyDue, zelleExpiryCopy, zelleMemoWarning, zelleRecipientName, zelleRecipientPhone } from "@/lib/zelle";

export type EmailLine = {
  name: string;
  size: string;
  quantity: number;
  lot: string;
  coaPath: string;
  image: string;
  unitCents: number;
  freeVials?: number;
  vials?: number;
  paidCents?: number;
};

const steps = [
  { glyph: "1", label: "Received" },
  { glyph: "2", label: "Packed & lot-verified" },
  { glyph: "3", label: "Shipped" },
  { glyph: "4", label: "Delivered" },
] as const;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function button(href: string, label: string, fill = "#14342f") {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${fill}" style="border-radius:999px;">
    <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1;font-weight:700;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a>
  </td></tr></table>`;
}

function pill(label: string, bg: string, color: string) {
  return `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:${bg};color:${color};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.2;font-weight:700;">${escapeHtml(label)}</span>`;
}

export async function buildOrderEmail(input: {
  orderNumber: string;
  email: string;
  lines: EmailLine[];
  guest: boolean;
  communityUrl?: string | null;
  total: number;
  placedAt: string | Date;
  shippingMethod?: string;
  shipping?: number;
  paymentMethod?: string;
  b1g3Discount?: number;
  freeVialCount?: number;
  merchandise?: number;
}) {
  const origin = publicSiteUrl();
  const subject = orderConfirmationSubject(input.orderNumber);
  const community = input.communityUrl?.trim() || "";
  const attachments: { filename: string; content: Buffer }[] = [];
  const cards: string[] = [];
  const signoff = site.founderName.trim() || "The ResearchPX team";
  const shippingLine = site.shipsNextBusinessDay ? "Ships in 1 business day" : "Tracked shipping on every order";
  const photo = site.founderPhoto.trim();
  const photoUrl = photo ? (photo.startsWith("http") ? photo : `${origin}${photo.startsWith("/") ? photo : `/${photo}`}`) : "";

  for (const line of input.lines) {
    const href = `${origin}/documents/#request`;
    const image = line.image ? (line.image.startsWith("http") ? line.image : `${origin}${line.image}`) : "";
    const freeVials = line.freeVials ?? 0;
    const vials = line.vials ?? line.quantity;
    const paid = line.paidCents != null ? line.paidCents / 100 : (line.unitCents / 100) * line.quantity;
    const price = freeVials > 0 && freeVials >= vials ? "FREE" : moneyExact(paid);
    const freeNote = freeVials > 0 ? (freeVials >= vials ? "FREE" : `${freeVials} FREE`) : "";
    const action = button(href, "Request a COA");
    cards.push(`<tr><td style="padding:0 0 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#ffffff;border:1px solid #e3ebe6;border-radius:16px;">
        <tr>
          <td width="96" valign="top" style="width:96px;padding:14px 0 14px 14px;">
            ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(`ResearchPX ${line.name} ${line.size} vial`)}" width="80" height="80" style="display:block;width:80px;height:80px;border:0;border-radius:12px;background:#f6f7f5;" />` : ""}
          </td>
          <td valign="top" style="padding:14px 14px 14px 12px;font-family:Arial,Helvetica,sans-serif;color:#14342f;">
            <p style="margin:0;font-size:16px;line-height:1.3;font-weight:700;">${escapeHtml(line.name)}</p>
            <p style="margin:4px 0 0;font-size:13px;line-height:1.4;color:#4d6558;">${escapeHtml(line.size)} · Qty ${line.quantity}</p>
            <p style="margin:4px 0 8px;font-size:15px;font-weight:700;">${escapeHtml(price)}${freeVials > 0 && freeVials < vials ? ` <span style="color:#8a9c92;text-decoration:line-through;font-weight:500;">${escapeHtml(moneyExact((line.unitCents / 100) * line.quantity))}</span>` : ""}</p>
            ${freeNote ? pill(freeNote, "#087a43", "#ffffff") : ""}
            ${pill("COA on request", "#f4f7f5", "#184a3c")}
            <div style="margin-top:8px;">${action}</div>
          </td>
        </tr>
      </table>
    </td></tr>`);
  }

  const stepper = steps
    .map((step, index) => {
      const current = index === 0;
      return `<td width="25%" valign="top" style="width:25%;padding:0 4px;font-family:Arial,Helvetica,sans-serif;text-align:center;">
        <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr>
          <td bgcolor="${current ? "#14342f" : "#e7eee9"}" width="28" height="28" style="width:28px;height:28px;border-radius:14px;color:${current ? "#ffffff" : "#4d6558"};font-size:13px;font-weight:700;text-align:center;line-height:28px;">${step.glyph}</td>
        </tr></table>
        <p style="margin:6px 0 0;font-size:11px;line-height:1.3;font-weight:${current ? "700" : "400"};color:${current ? "#14342f" : "#4d6558"};">${current ? "Now · " : ""}${escapeHtml(step.label)}</p>
      </td>`;
    })
    .join("");

  const trustIcon = (kind: string) => {
    const label = kind === "hplc" ? "HPLC" : kind === "lot" ? "LOT" : "SHIP";
    const file = kind === "hplc" || kind === "lot" || kind === "ship" ? kind : "hplc";
    const src = `${publicSiteUrl()}/email/${file}.png`;
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td bgcolor="#e7f3ea" width="40" height="40" align="center" valign="middle" style="width:40px;height:40px;background:#e7f3ea;border-radius:12px;">
        <!--[if mso]><span style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;color:#438362;">${label}</span><![endif]-->
        <!--[if !mso]><!--><img src="${escapeHtml(src)}" width="20" height="20" alt="" style="display:block;border:0;" /><!--<![endif]-->
      </td>
    </tr></table>`;
  };

  const trusts = [
    ["hplc", "HPLC", "Third-party HPLC tested", "Certificates name the lot, the date, and the HPLC results printed on them."],
    ["lot", "LOT", "Lot-matched COA", "The lot on this note is the lot on the certificate for that size."],
    ["ship", "SHIP", "Free 2–3 Day Priority Shipping on $200+", shippingLine],
  ]
    .map(
      ([kind, label, title, body]) => `<tr><td style="padding:0 0 8px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f7faf8;border-radius:12px;">
          <tr>
            <td width="52" valign="top" style="width:52px;padding:12px 0 12px 12px;">${trustIcon(kind)}</td>
            <td style="padding:12px;font-family:Arial,Helvetica,sans-serif;color:#14342f;">
              <p style="margin:0;font-size:14px;font-weight:700;">${escapeHtml(title)}</p>
              <p style="margin:4px 0 0;font-size:13px;line-height:1.4;color:#4d6558;">${escapeHtml(body)}</p>
              <span style="display:none;">${escapeHtml(label)}</span>
            </td>
          </tr>
        </table>
      </td></tr>`,
    )
    .join("");

  const founderPhoto = photoUrl
    ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(signoff)}" width="56" height="56" style="display:block;width:56px;height:56px;border:0;border-radius:28px;" />`
    : "";

  const communityBlock = community
    ? `<tr><td style="padding:8px 8px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#14342f;border-radius:16px;">
          <tr><td style="padding:22px;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">
            <p style="margin:0;font-size:20px;font-weight:700;">Come say hello.</p>
            <p style="margin:8px 0 14px;font-size:14px;line-height:1.45;color:#d5e6de;">A place for catalog questions. Not a use instruction.</p>
            ${button(community, "Join the community", "#438362")}
          </td></tr>
        </table>
      </td></tr>`
    : "";

  const zelle = input.paymentMethod === "zelle";
  const zelleName = zelleRecipientName();
  const zellePhone = zelleRecipientPhone();
  const zelleTotal = moneyDue(input.total);
  const zelleBlock = zelle
    ? `<tr><td bgcolor="#ffffff" style="padding:8px 22px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f1f8f4;border:2px solid #087a43;border-radius:16px;">
          <tr><td style="padding:20px;font-family:Arial,Helvetica,sans-serif;color:#0e1712;">
            <p style="margin:0;font-size:20px;font-weight:700;">Pay with Zelle</p>
            <p style="margin:6px 0 0;font-size:14px;color:#56655c;">Send from your bank's app</p>
            <p style="margin:16px 0 0;font-size:13px;letter-spacing:0.06em;color:#087a43;font-weight:700;">STEP 1 — SEND THE EXACT TOTAL</p>
            <p style="margin:6px 0 0;font-size:28px;font-weight:800;">${escapeHtml(zelleTotal)}</p>
            <p style="margin:10px 0 0;font-size:14px;"><b>Recipient</b><br />${escapeHtml(zelleName)}</p>
            <p style="margin:8px 0 0;font-size:14px;"><b>Phone</b><br />${escapeHtml(zellePhone)}</p>
            <p style="margin:8px 0 0;font-size:13px;color:#56655c;">Open your bank's app and choose Send with Zelle.</p>
            <p style="margin:16px 0 0;font-size:13px;letter-spacing:0.06em;color:#087a43;font-weight:700;">STEP 2 — PUT ONLY YOUR ORDER NUMBER IN THE MEMO/NOTE</p>
            <p style="margin:8px 0 0;font-size:22px;font-weight:700;font-family:Consolas,Menlo,monospace;">${escapeHtml(input.orderNumber)}</p>
            <p style="margin:8px 0 0;font-size:13px;color:#243b30;">${escapeHtml(zelleMemoWarning)}</p>
            <p style="margin:16px 0 0;font-size:13px;letter-spacing:0.06em;color:#087a43;font-weight:700;">STEP 3 — THAT'S IT</p>
            <p style="margin:6px 0 0;font-size:14px;line-height:1.45;">${escapeHtml(zelleExpiryCopy)}</p>
          </td></tr>
        </table>
      </td></tr>`
    : "";

  const guestBlock = input.guest
    ? `<tr><td style="padding:8px 8px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#ffffff;border:1px solid #e3ebe6;border-radius:16px;">
          <tr><td style="padding:22px;font-family:Arial,Helvetica,sans-serif;color:#14342f;">
            <p style="margin:0;font-size:20px;font-weight:700;">Create an account to track orders and COAs</p>
            <p style="margin:8px 0 0;font-size:14px;line-height:1.45;color:#4d6558;">Optional. This email is already filled in, and signing up with it links this order to the account.</p>
            <p style="margin:10px 0 0;font-size:14px;line-height:1.5;">Track orders<br />COA vault<br />Points once the email is verified</p>
            <div style="margin-top:14px;">${button(`${origin}/account/signup/?email=${encodeURIComponent(input.email)}&next=/account/`, "Create an account")}</div>
          </td></tr>
        </table>
      </td></tr>`
    : "";

  const socials = socialLinks
    .filter((item) => item.href && item.label)
    .map((item) => `<a href="${escapeHtml(item.href)}" style="color:#8fbfa4;text-decoration:none;font-weight:700;">${escapeHtml(item.label)}</a>`)
    .join("&nbsp;&nbsp;");

  const support = site.supportEmail
    ? `<a href="mailto:${escapeHtml(site.supportEmail)}" style="color:#ffffff;text-decoration:underline;">${escapeHtml(site.supportEmail)}</a>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f6f4;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">You're in. Order ${escapeHtml(input.orderNumber)} is confirmed. ${escapeHtml(subject)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f3f6f4;">
    <tr><td align="center" style="padding:16px 10px 28px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr><td bgcolor="#14342f" style="padding:18px 22px;border-radius:18px 18px 0 0;font-family:Arial,Helvetica,sans-serif;">
          <span style="font-size:22px;line-height:1;font-weight:700;letter-spacing:-0.04em;color:#ffffff;">Research</span><span style="font-size:22px;line-height:1;font-weight:700;letter-spacing:-0.04em;color:#8fbfa4;">PX</span>
        </td></tr>
        <tr><td bgcolor="#1c463f" style="padding:7px 22px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.4;color:#c5d5ce;">Research use only. Not for human or veterinary use. 21+.</td></tr>
        <tr><td bgcolor="#ffffff" style="padding:28px 22px 8px;font-family:Georgia,'Times New Roman',serif;color:#14342f;">
          <h1 style="margin:0;font-size:34px;line-height:1.05;font-weight:700;letter-spacing:-0.03em;">${zelle ? "Your order is placed." : "You're in. Order confirmed."}</h1>
          <p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:#4d6558;">${zelle ? "Awaiting Zelle payment. The exact steps are below." : "The lot paperwork for this order is below."}</p>
        </td></tr>
        <tr><td bgcolor="#ffffff" style="padding:8px 22px 18px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f7faf8;border-radius:14px;">
            <tr>
              <td style="padding:14px 16px;font-family:Arial,Helvetica,sans-serif;color:#14342f;">
                <p style="margin:0;font-size:11px;letter-spacing:0.08em;color:#48745e;">ORDER</p>
                <p style="margin:4px 0 0;font-size:16px;font-weight:700;">${escapeHtml(input.orderNumber)}</p>
              </td>
              <td style="padding:14px 16px;font-family:Arial,Helvetica,sans-serif;color:#14342f;" align="right">
                <p style="margin:0;font-size:13px;color:#4d6558;">${escapeHtml(formatOrderDate(input.placedAt))}</p>
                <p style="margin:4px 0 0;font-size:18px;font-weight:700;">${escapeHtml(moneyExact(input.total))}</p>
              </td>
            </tr>
          </table>
        </td></tr>
        ${zelleBlock}
        <tr><td bgcolor="#ffffff" style="padding:0 14px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">${cards.join("")}</table></td></tr>
        ${
          (input.freeVialCount ?? 0) > 0 && (input.b1g3Discount ?? 0) > 0
            ? `<tr><td bgcolor="#ffffff" style="padding:0 22px 8px;font-family:Arial,Helvetica,sans-serif;color:#087a43;font-size:14px;font-weight:700;">Buy 1, Get 3 Free (${input.freeVialCount} free vials) − ${escapeHtml(moneyExact(input.b1g3Discount ?? 0))}</td></tr>`
            : ""
        }
        ${
          input.merchandise != null
            ? `<tr><td bgcolor="#ffffff" style="padding:0 22px 12px;font-family:Arial,Helvetica,sans-serif;color:#14342f;font-size:14px;">Subtotal ${escapeHtml(moneyExact(input.merchandise))}</td></tr>`
            : ""
        }
        <tr><td bgcolor="#ffffff" style="padding:8px 18px 18px;">
          <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.08em;color:#48745e;">WHERE IT STANDS</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;"><tr>${stepper}</tr></table>
        </td></tr>
        <tr><td bgcolor="#ffffff" style="padding:0 22px 8px;">
          <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:0.08em;color:#48745e;">WHAT WE CAN STAND BEHIND</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">${trusts}</table>
        </td></tr>
        <tr><td style="padding:8px 8px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f7faf8;border-radius:16px;">
            <tr>
              ${photoUrl ? `<td width="78" valign="top" style="width:78px;padding:18px 0 18px 18px;">${founderPhoto}</td>` : ""}
              <td style="padding:18px;font-family:Arial,Helvetica,sans-serif;color:#14342f;">
                <p style="margin:0;font-size:16px;font-weight:700;">A note from us</p>
                <p style="margin:8px 0 0;font-size:14px;line-height:1.5;">Glad this one is in motion. The lot on each vial is the lot on its certificate, and that file is the record for what is in the order. This note is not a use instruction.</p>
                <p style="margin:12px 0 0;font-size:14px;font-weight:700;">${escapeHtml(signoff)}</p>
              </td>
            </tr>
          </table>
        </td></tr>
        ${communityBlock}
        ${guestBlock}
        <tr><td bgcolor="#14342f" style="padding:22px;border-radius:0 0 18px 18px;font-family:Arial,Helvetica,sans-serif;color:#d5e6de;font-size:13px;line-height:1.6;">
          <p style="margin:0 0 8px;">${escapeHtml(membershipPriceSummary())}</p>
          ${support ? `<p style="margin:0 0 8px;">Support: ${support}</p>` : ""}
          ${socials ? `<p style="margin:0 0 8px;">${socials}</p>` : ""}
          <p style="margin:0 0 8px;">
            <a href="${origin}/shipping/" style="color:#ffffff;text-decoration:underline;">Shipping</a>&nbsp;&nbsp;
            <a href="${origin}/terms/" style="color:#ffffff;text-decoration:underline;">Terms</a>&nbsp;&nbsp;
            <a href="${origin}/privacy/" style="color:#ffffff;text-decoration:underline;">Privacy</a>&nbsp;&nbsp;
            <a href="${origin}/documents/" style="color:#ffffff;text-decoration:underline;">Documents</a>
          </p>
          <p style="margin:0;font-size:11px;color:#9fb4ab;">Research use only. Not for human or veterinary use. 21+.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    "Research use only. Not for human or veterinary use. 21+.",
    subject,
    zelle
      ? `Your order is placed. ${input.orderNumber}. ${formatOrderDate(input.placedAt)}. Total ${zelleTotal}. Awaiting Zelle payment.`
      : `You're in. Order confirmed. ${input.orderNumber}. ${formatOrderDate(input.placedAt)}. Total ${moneyExact(input.total)}.`,
    zelle ? `Pay with Zelle. Send the exact total ${zelleTotal} to ${zelleName} at ${zellePhone}. Open your bank's app and choose Send with Zelle.` : "",
    zelle ? `Put ONLY your order number ${input.orderNumber} in the memo/note. ${zelleMemoWarning}` : "",
    zelle ? zelleExpiryCopy : "",
    ...input.lines.map((line) => {
      const freeVials = line.freeVials ?? 0;
      const vials = line.vials ?? line.quantity;
      const paid = line.paidCents != null ? line.paidCents / 100 : (line.unitCents / 100) * line.quantity;
      const price = freeVials > 0 && freeVials >= vials ? "FREE" : moneyExact(paid);
      const freeNote = freeVials > 0 ? ` ${freeVials >= vials ? "FREE" : `${freeVials} FREE`}.` : "";
      return `${line.name} ${line.size} x ${line.quantity}. ${price}.${freeNote} Certificate available on request: ${origin}/documents/#request`;
    }),
    (input.freeVialCount ?? 0) > 0 && (input.b1g3Discount ?? 0) > 0
      ? `Buy 1, Get 3 Free (${input.freeVialCount} free vials) - ${moneyExact(input.b1g3Discount ?? 0)}.`
      : "",
    input.merchandise != null ? `Subtotal ${moneyExact(input.merchandise)}.` : "",
    "Current step: Received. Later steps are Packed & lot-verified, Shipped, Delivered.",
    shippingLine,
    input.shippingMethod
      ? `Shipping: ${input.shippingMethod}${input.shipping === 0 ? " (free)" : input.shipping != null ? ` (${moneyExact(input.shipping)})` : ""}.`
      : "Free 2–3 Day Priority Shipping on orders $200+.",
    community ? `Community: ${community}` : "",
    input.guest ? `Create an account to track orders and COAs: ${origin}/account/signup/?email=${encodeURIComponent(input.email)}&next=/account/` : "",
    signoff,
    membershipPriceSummary(),
    site.supportEmail ? `Support: ${site.supportEmail}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text, attachments, attached: attachments.map((file) => file.filename) };
}
