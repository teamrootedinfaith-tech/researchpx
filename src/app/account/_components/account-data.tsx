"use client";

import { isMembershipTier, type MembershipTier } from "@/lib/membership";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type AccountUser = {
  email: string | null;
  phone: string | null;
  name: string | null;
  firstName: string;
  emailVerified: boolean;
};

export type Subscription = {
  id: string;
  name: string;
  size: string;
  pack: string;
  quantity: number;
  cadence: string;
  unitCents: number;
  status: string;
  nextDeliveryAt: string | null;
};

export type OrderLine = {
  id: string;
  sku?: string;
  name: string;
  size: string;
  pack: string;
  quantity: number;
  unitCents: number;
  lot?: string;
  coaPath?: string;
};

export type AccountOrder = {
  id: string;
  number: string;
  status: string;
  totalCents: number;
  paymentMethod: string;
  paymentDiscountCents: number;
  createdAt: string;
  lines: OrderLine[];
};

type AccountContextValue = {
  user: AccountUser;
  orders: AccountOrder[];
  subscriptions: Subscription[];
  tier: MembershipTier;
  cycle: string;
  points: number;
  membershipNote: string;
  membershipPayment: { clientSecret: string; publishableKey: string } | null;
  loaded: boolean;
  choosePlan: (choice: "member" | "vip" | "founder" | "cancel", cycle: "monthly" | "annual") => Promise<void>;
  updateSubscription: (id: string, action: "skip" | "pause" | "cancel") => Promise<void>;
};

const AccountContext = createContext<AccountContextValue | null>(null);

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("Account data is only available inside the account shell.");
  return value;
}

export function accountLabel(user: AccountUser) {
  return user.name?.trim() || user.email || user.phone || "Researcher";
}

export function welcomeTitle(user: AccountUser) {
  const first = user.firstName.trim() || user.name?.trim().split(/\s+/)[0] || "";
  if (first) return `Welcome back, ${first}`;
  return accountLabel(user);
}

export function AccountProvider({ user, children }: { user: AccountUser; children: ReactNode }) {
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [tier, setTier] = useState<MembershipTier>("none");
  const [cycle, setCycle] = useState("");
  const [points, setPoints] = useState(0);
  const [membershipNote, setMembershipNote] = useState("");
  const [membershipPayment, setMembershipPayment] = useState<{ clientSecret: string; publishableKey: string } | null>(null);
  const [loaded, setLoaded] = useState(!user.emailVerified);

  useEffect(() => {
    if (!user.emailVerified) return;
    let cancelled = false;
    (async () => {
      const ordersResponse = await fetch("/api/orders/");
      const ordersData = (await ordersResponse.json().catch(() => ({}))) as { orders?: AccountOrder[] };
      const subsResponse = await fetch("/api/subscriptions/");
      const subsData = (await subsResponse.json().catch(() => ({}))) as { subscriptions?: Subscription[] };
      const membershipResponse = await fetch("/api/membership/");
      const membershipData = (await membershipResponse.json().catch(() => ({}))) as {
        membership?: { membershipTier: string; membershipCycle: string; pointsBalance: number } | null;
      };
      if (cancelled) return;
      setOrders(ordersData.orders ?? []);
      setSubscriptions(subsData.subscriptions ?? []);
      if (membershipData.membership && isMembershipTier(membershipData.membership.membershipTier)) {
        setTier(membershipData.membership.membershipTier);
        setCycle(membershipData.membership.membershipCycle);
        setPoints(membershipData.membership.pointsBalance);
      }
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user.emailVerified]);

  async function choosePlan(choice: "member" | "vip" | "founder" | "cancel", nextCycle: "monthly" | "annual") {
    setMembershipPayment(null);
    const response = await fetch("/api/membership/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(choice === "cancel" ? { action: "cancel" } : { tier: choice, cycle: nextCycle }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      billing?: string;
      clientSecret?: string | null;
      publishableKey?: string;
      membership?: { membershipTier: string; membershipCycle: string };
    };
    if (!response.ok || !data.membership || !isMembershipTier(data.membership.membershipTier)) {
      setMembershipNote(data.error || "The plan could not be saved.");
      return;
    }
    setTier(data.membership.membershipTier);
    setCycle(data.membership.membershipCycle);
    if (data.billing === "stripe" && data.clientSecret && data.publishableKey) {
      setMembershipPayment({ clientSecret: data.clientSecret, publishableKey: data.publishableKey });
      setMembershipNote("Confirm the card to start this plan. It turns on when Stripe confirms the payment.");
      return;
    }
    setMembershipNote(
      data.billing === "stripe"
        ? "Stripe started the subscription but did not return a payment form. The plan stays unchanged until the card is confirmed."
        : data.billing === "pending_keys"
          ? "Your plan is saved. Card billing starts when Stripe price IDs are connected."
          : data.billing === "cancelled"
            ? "Plan cancelled. Nothing further will be billed."
            : "Plan saved.",
    );
  }

  async function updateSubscription(id: string, action: "skip" | "pause" | "cancel") {
    const response = await fetch("/api/subscriptions/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (!response.ok) return;
    const list = await fetch("/api/subscriptions/");
    const data = (await list.json().catch(() => ({}))) as { subscriptions?: Subscription[] };
    setSubscriptions(data.subscriptions ?? []);
  }

  return (
    <AccountContext.Provider value={{ user, orders, subscriptions, tier, cycle, points, membershipNote, membershipPayment, loaded, choosePlan, updateSubscription }}>
      {children}
    </AccountContext.Provider>
  );
}
