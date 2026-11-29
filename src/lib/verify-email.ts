import { randomBytes } from "node:crypto";
import { hashToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { emailConfigured, sendTransactionalEmail } from "@/lib/email";
import { publicSiteUrl } from "@/lib/site-url";

const DAY_MS = 24 * 60 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;

export async function issueVerification(userId: string, email: string, origin?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: false as const, error: "Account not found.", status: 404 };
  const sentAt = user.verificationSentAt?.getTime() ?? 0;
  const wait = RESEND_COOLDOWN_MS - (Date.now() - sentAt);
  if (user.verificationSentAt && wait > 0) {
    return { ok: false as const, error: "Wait a minute before sending another verification email.", status: 429, retryAfterSeconds: Math.ceil(wait / 1000) };
  }
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + DAY_MS);
  await prisma.emailToken.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  });
  await prisma.user.update({ where: { id: userId }, data: { verificationSentAt: new Date() } });
  const url = `${(origin || publicSiteUrl()).replace(/\/$/, "")}/api/auth/verify-email/?token=${encodeURIComponent(token)}`;
  const html = `<p>Research use only. Not for human or veterinary use. 21+.</p>
<p>Confirm ${email} for your ResearchPX account. This link signs you in and returns you to checkout. It works once and expires in 24 hours.</p>
<p><a href="${url}">Verify email</a></p>`;
  const delivery = await sendTransactionalEmail({
    to: email,
    subject: "Verify your ResearchPX email",
    html,
    text: `Verify your ResearchPX email: ${url}`,
  });
  if (!delivery.sent) console.info(`[email not configured] verify ${url}`);
  return {
    ok: true as const,
    emailConfigured: emailConfigured(),
    verifyUrl: delivery.sent ? undefined : url,
  };
}

export async function applyUnappliedPoints(userId: string) {
  const pending = await prisma.order.findMany({ where: { userId, pointsApplied: false } });
  const sum = pending.reduce((total, order) => total + order.pointsEarned, 0);
  if (!pending.length) return;
  await prisma.$transaction([
    ...(sum > 0
      ? [prisma.user.update({ where: { id: userId }, data: { pointsBalance: { increment: sum } } })]
      : []),
    prisma.order.updateMany({ where: { id: { in: pending.map((order) => order.id) } }, data: { pointsApplied: true } }),
  ]);
}
