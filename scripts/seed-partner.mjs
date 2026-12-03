import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const email = "partner-preview@example.com";
const code = "RPXBENCH";
const prisma = new PrismaClient();

const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
const user = await prisma.user.upsert({
  where: { email },
  update: {},
  create: {
    email,
    name: "Preview Partner",
    firstName: "Preview",
    lastName: "Partner",
    passwordHash,
    emailVerifiedAt: new Date(),
  },
});

const existing = await prisma.partner.findUnique({ where: { userId: user.id } });
if (!existing) {
  await prisma.partner.create({
    data: {
      userId: user.id,
      displayName: "Preview Partner",
      code,
      status: "active",
    },
  });
}

console.log("Partner preview code is ready.");
await prisma.$disconnect();
