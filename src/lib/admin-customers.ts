export type CustomerUser = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  firstName: string;
  lastName: string;
};

export type CustomerOrder = {
  email: string;
  shipName: string;
  phone: string;
  status: string;
  totalCents: number;
  createdAt: Date;
  userId: string | null;
};

export type CustomerRow = {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  paidCents: number;
  lastOrderAt: Date | null;
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function accountName(user: CustomerUser | undefined) {
  if (!user) return "";
  const named = user.name?.trim() || "";
  if (named) return named;
  return [user.firstName, user.lastName].map((part) => part.trim()).filter(Boolean).join(" ");
}

export function buildCustomerRows(users: CustomerUser[], orders: CustomerOrder[]): CustomerRow[] {
  const byEmail = new Map<string, { user?: CustomerUser; orders: CustomerOrder[] }>();
  for (const user of users) {
    if (!user.email?.trim()) continue;
    const email = normalizeEmail(user.email);
    const row = byEmail.get(email) ?? { orders: [] };
    row.user = user;
    byEmail.set(email, row);
  }
  for (const order of orders) {
    if (!order.email?.trim()) continue;
    const email = normalizeEmail(order.email);
    const row = byEmail.get(email) ?? { orders: [] };
    row.orders.push(order);
    byEmail.set(email, row);
  }
  return [...byEmail.entries()]
    .map(([email, row]) => {
      const sorted = [...row.orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const paid = sorted.filter((order) => order.status === "paid");
      return {
        email,
        name: accountName(row.user) || sorted.find((order) => order.shipName.trim())?.shipName.trim() || "",
        phone: row.user?.phone?.trim() || sorted.find((order) => order.phone.trim())?.phone.trim() || "",
        orderCount: sorted.length,
        paidCents: paid.reduce((sum, order) => sum + order.totalCents, 0),
        lastOrderAt: sorted[0]?.createdAt ?? null,
      };
    })
    .sort((a, b) => {
      const left = a.lastOrderAt?.getTime() ?? 0;
      const right = b.lastOrderAt?.getTime() ?? 0;
      if (right !== left) return right - left;
      return a.email.localeCompare(b.email);
    });
}
