import { site } from "@/config";
import { coaProductPeeks } from "@/lib/coa-public";
import { emailConfigured, sendTransactionalEmail } from "@/lib/email";
import { NextResponse } from "next/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: "Enter the request details." }, { status: 400 });
  if (text(body.company)) return NextResponse.json({ ok: true });

  const name = text(body.name);
  const email = text(body.email);
  const product = text(body.product);
  const orderNumber = text(body.orderNumber);
  const known = coaProductPeeks().find((item) => item.slug === product);

  if (!name || name.length > 80) return NextResponse.json({ ok: false, error: "Enter your name." }, { status: 400 });
  if (!email || email.length > 254 || /[\r\n]/.test(email) || !emailPattern.test(email)) {
    return NextResponse.json({ ok: false, error: "Enter a valid email." }, { status: 400 });
  }
  if (!known) return NextResponse.json({ ok: false, error: "Choose a product." }, { status: 400 });
  if (orderNumber.length > 40) return NextResponse.json({ ok: false, error: "Order number is too long." }, { status: 400 });

  const subject = `COA request: ${known.name}`;
  const lines = [`Name: ${name}`, `Email: ${email}`, `Product: ${known.name}`, `Order number: ${orderNumber || "—"}`, "", "Please send the certificate of analysis."];
  const mailto = `mailto:${site.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;

  if (!emailConfigured()) {
    return NextResponse.json({ ok: false, mailto, error: "Email is not connected on this server." });
  }

  const plain = lines.join("\n");
  const result = await sendTransactionalEmail({
    to: site.supportEmail,
    replyTo: email,
    subject,
    text: plain,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#14342f;white-space:pre-wrap;">${escapeHtml(plain)}</div>`,
  });
  if (!result.sent) return NextResponse.json({ ok: false, mailto, error: "The request was not sent." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
