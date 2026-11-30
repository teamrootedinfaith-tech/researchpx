import { publicSiteUrl } from "@/lib/site-url";

export type OutboundEmail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
};

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendTransactionalEmail(message: OutboundEmail) {
  if (!emailConfigured()) {
    console.info(
      `[email not configured] to=${message.to} subject=${message.subject} attachments=${message.attachments?.map((file) => file.filename).join(",") || "none"}`,
    );
    console.info(message.text || message.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 500));
    return { sent: false as const, reason: "email not configured" as const };
  }
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo || process.env.EMAIL_REPLY_TO || undefined,
      attachments: message.attachments?.map((file) => ({ filename: file.filename, content: file.content })),
    });
    if (result.error) {
      console.error("[email] Resend rejected the message", result.error);
      return { sent: false as const, reason: "provider rejected the message" as const };
    }
    return { sent: true as const };
  } catch (error) {
    console.error("[email] send failed", error);
    return { sent: false as const, reason: "send failed" as const };
  }
}

export function verificationUrl(token: string) {
  return `${publicSiteUrl()}/api/auth/verify-email/?token=${encodeURIComponent(token)}`;
}
