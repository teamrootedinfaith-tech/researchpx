import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/config";
import { orderConfirmationSubject } from "@/lib/order-number";
import { publicSiteUrl } from "@/lib/site-url";

export type EmailLine = {
  name: string;
  size: string;
  quantity: number;
  lot: string;
  coaPath: string;
};

const steps = ["Order received", "Packed and lot-verified", "Shipped with tracking", "Delivered"] as const;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function readCoa(coaPath: string) {
  if (!coaPath.startsWith("/coas/")) return null;
  const absolute = path.join(process.cwd(), "public", coaPath.replace(/^\//, ""));
  try {
    const content = await readFile(absolute);
    return { filename: path.basename(absolute), content };
  } catch (error) {
    console.error(`[email] COA file missing for ${coaPath}`, error);
    return null;
  }
}

export async function buildOrderEmail(input: {
  orderNumber: string;
  email: string;
  lines: EmailLine[];
  guest: boolean;
  communityUrl?: string | null;
}) {
  const origin = publicSiteUrl();
  const subject = orderConfirmationSubject(input.orderNumber);
  const community = input.communityUrl?.trim() || "";
  const attachments: { filename: string; content: Buffer }[] = [];
  const seen = new Set<string>();
  const rows: string[] = [];

  for (const line of input.lines) {
    const file = line.coaPath ? await readCoa(line.coaPath) : null;
    if (file && !seen.has(file.filename)) {
      seen.add(file.filename);
      attachments.push(file);
    }
    const lot = line.lot ? escapeHtml(line.lot) : "No lot posted for this size";
    const href = line.coaPath ? `${origin}${line.coaPath}` : "";
    const link = href
      ? `<a href="${escapeHtml(href)}">Open the certificate${file ? ` (${escapeHtml(file.filename)})` : ""}</a>`
      : "No certificate posted for this size";
    const attached = file ? `Attached: ${escapeHtml(file.filename)}` : "No PDF file is on the server for this size, so it is not attached.";
    rows.push(`<tr>
      <td style="padding:10px 0;border-bottom:1px solid #e4ece7;">
        <strong>${escapeHtml(line.name)}</strong><br />
        ${escapeHtml(line.size)} · Qty ${line.quantity}<br />
        Lot ${lot}<br />
        ${link}<br />
        <span style="color:#4d6558;">${attached}</span>
      </td>
    </tr>`);
  }

  const timeline = steps
    .map((label, index) => {
      const current = index === 0;
      return `<li style="margin:0 0 8px;padding:8px 10px;border-radius:8px;${current ? "background:#14342f;color:#ffffff;font-weight:700;" : "background:#f4f7f5;color:#4d6558;"}">${current ? "Current · " : ""}${label}</li>`;
    })
    .join("");

  const support = site.supportEmail
    ? `<a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a>`
    : "Support email is not published yet. The placeholder in src/config.ts is still empty.";

  const communityBlock = community
    ? `<div style="margin-top:24px;padding:16px;border:1px solid #d7e6dc;border-radius:12px;">
        <p style="margin:0 0 8px;font-weight:700;">Research community</p>
        <p style="margin:0 0 8px;">Compare catalog questions with other researchers. This is not a use instruction.</p>
        <a href="${escapeHtml(community)}">Open the community</a>
      </div>`
    : "";

  const guestBlock = input.guest
    ? `<div style="margin-top:24px;padding:16px;border:1px solid #d7e6dc;border-radius:12px;">
        <p style="margin:0 0 8px;font-weight:700;">Create an account to track orders and COAs</p>
        <p style="margin:0 0 8px;">Optional. Your email is already filled in. Signing up with this address links this order to the account.</p>
        <a href="${origin}/account/signup/?email=${encodeURIComponent(input.email)}&amp;next=/account/">Create an account</a>
      </div>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#f6f7f5;color:#14342f;font-family:Georgia,serif;">
  <div style="max-width:640px;margin:0 auto;padding:24px;">
    <p style="margin:0;padding:12px 14px;background:#122e29;color:#e7f3ea;border-radius:10px;font-family:Arial,sans-serif;font-size:14px;">Research use only. Not for human or veterinary use. 21+.</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:0.08em;color:#48745e;">ORDER ${escapeHtml(input.orderNumber)}</p>
    <h1 style="font-size:28px;line-height:1.2;margin:8px 0 16px;">${escapeHtml(subject)}</h1>
    <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;">${rows.join("")}</table>
    <h2 style="font-family:Arial,sans-serif;font-size:18px;margin:24px 0 8px;">Where this order stands</h2>
    <ol style="margin:0;padding:0;list-style:none;font-family:Arial,sans-serif;font-size:14px;">${timeline}</ol>
    ${communityBlock}
    <div style="margin-top:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;">
      <p style="margin:0 0 8px;font-weight:700;">A note from the founder</p>
      <p style="margin:0;">Thank you for the order. ResearchPX ships laboratory materials only. The lot number and the certificate are the record for each vial. This note is not a use instruction.</p>
    </div>
    ${guestBlock}
    <p style="margin-top:24px;font-family:Arial,sans-serif;font-size:13px;color:#4d6558;">Support: ${support}</p>
  </div>
</body>
</html>`;

  const text = [
    "Research use only. Not for human or veterinary use. 21+.",
    subject,
    ...input.lines.map((line) => {
      const href = line.coaPath ? `${origin}${line.coaPath}` : "No certificate posted for this size";
      return `${line.name} ${line.size} x ${line.quantity}. Lot ${line.lot || "not posted"}. ${href}`;
    }),
    "Current step: Order received. Later steps are Packed and lot-verified, Shipped with tracking, Delivered.",
    community ? `Community: ${community}` : "",
    input.guest ? `Create an account to track orders and COAs: ${origin}/account/signup/?email=${encodeURIComponent(input.email)}&next=/account/` : "",
    site.supportEmail ? `Support: ${site.supportEmail}` : "Support email is not published yet.",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text, attachments, attached: attachments.map((file) => file.filename) };
}
