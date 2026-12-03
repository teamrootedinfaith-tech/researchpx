import { PrismaClient } from "@prisma/client";

const code = "RPXBENCH";
const email = "partner-preview@example.com";
const prisma = new PrismaClient();

const partner = await prisma.partner.findUnique({ where: { code } });
if (partner) {
  await prisma.order.updateMany({
    where: { partnerId: partner.id },
    data: { partnerId: "", partnerCode: "" },
  });
  await prisma.partner.delete({ where: { id: partner.id } });
}

const user = await prisma.user.findUnique({
  where: { email },
  include: { partner: true, orders: { select: { id: true } } },
});
if (user && !user.partner && user.orders.length === 0) {
  await prisma.session.deleteMany({ where: { userId: user.id } });
  await prisma.phoneCode.deleteMany({ where: { userId: user.id } });
  await prisma.emailToken.deleteMany({ where: { userId: user.id } });
  await prisma.subscription.deleteMany({ where: { userId: user.id } });
  await prisma.user.delete({ where: { id: user.id } });
}

console.log(partner ? "Removed test partner RPXBENCH." : "RPXBENCH was not in the database.");
await prisma.$disconnect();
