"use client";

import { CardPayment } from "@/components/card-payment";
import { SignInGate } from "@/components/sign-in-gate";
import { Button } from "@/components/ui/button";
import { moneyExact } from "@/lib/catalog";
import { isMembershipTier, membershipPerks, membershipPrices, type MembershipTier } from "@/lib/membership";
import { cadenceLabel, isCadence } from "@/lib/subscribe";
import Link from "next/link";
import { useEffect, useState } from "react";

type Subscription = {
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
type Line = { id: string; name: string; size: string; pack: string; quantity: number; unitCents: number; lot?: string; coaPath?: string };
type Order = {
  id: string;
  number: string;
  status: string;
  totalCents: number;
  paymentMethod: string;
  paymentDiscountCents: number;
  createdAt: string;
  lines: Line[];
};

function planName(tier: MembershipTier, cycle: string) {
  if (tier === "none") return "No plan";
  const name = tier === "vip" ? "VIP" : tier === "founder" ? "Founder" : "Member";
  if (!cycle || tier === "member") return name;
  return `${name} ${cycle === "annual" ? "Annual" : "Monthly"}`;
}

async function choosePlan(
  choice: "member" | "vip" | "founder" | "cancel",
  cycle: "monthly" | "annual",
  setTier: (value: MembershipTier) => void,
  setCycle: (value: string) => void,
  setNote: (value: string) => void,
  setPayment: (value: { clientSecret: string; publishableKey: string } | null) => void,
) {
  setPayment(null);
  const response = await fetch("/api/membership/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(choice === "cancel" ? { action: "cancel" } : { tier: choice, cycle }),
  });
  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    billing?: string;
    clientSecret?: string | null;
    publishableKey?: string;
    membership?: { membershipTier: string; membershipCycle: string };
  };
  if (!response.ok || !data.membership || !isMembershipTier(data.membership.membershipTier)) {
    setNote(data.error || "The plan could not be saved.");
    return;
  }
  setTier(data.membership.membershipTier);
  setCycle(data.membership.membershipCycle);
  if (data.billing === "stripe" && data.clientSecret && data.publishableKey) {
    setPayment({ clientSecret: data.clientSecret, publishableKey: data.publishableKey });
    setNote("Confirm the card to start this plan. It turns on when Stripe confirms the payment.");
    return;
  }
  setNote(
    data.billing === "stripe"
      ? "Stripe started the subscription but did not return a payment form. The plan stays unchanged until the card is confirmed."
      : data.billing === "pending_keys"
        ? "Your plan is saved. Card billing starts when Stripe price IDs are connected."
        : data.billing === "cancelled"
          ? "Plan cancelled. Nothing further will be billed."
          : "Plan saved.",
  );
}

async function updateSubscription(id: string, action: string, setSubscriptions: (value: Subscription[]) => void) {
  const response = await fetch("/api/subscriptions/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action }),
  });
  if (!response.ok) return;
  const list = await fetch("/api/subscriptions/");
  const data = (await list.json()) as { subscriptions?: Subscription[] };
  setSubscriptions(data.subscriptions ?? []);
}

export function AccountView({ googleReady }: { googleReady: boolean }) {
  const [state, setState] = useState<"loading" | "signed-out" | "ready">("loading");
  const [verified, setVerified] = useState(false);
  const [accountEmail, setAccountEmail] = useState("");
  const [label, setLabel] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [tier, setTier] = useState<MembershipTier>("none");
  const [cycle, setCycle] = useState("");
  const [points, setPoints] = useState(0);
  const [membershipNote, setMembershipNote] = useState("");
  const [membershipPayment, setMembershipPayment] = useState<{ clientSecret: string; publishableKey: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me/")
      .then(async (response) => {
        if (!response.ok) {
          setState("signed-out");
          return;
        }
        const data = (await response.json()) as { user: { email: string | null; phone: string | null; name: string | null; emailVerified?: boolean } | null };
        if (!data.user) {
          setState("signed-out");
          return;
        }
        setLabel(data.user.name || data.user.email || data.user.phone || "Researcher");
        setAccountEmail(data.user.email || "");
        setVerified(Boolean(data.user.emailVerified));
        if (!data.user.emailVerified) {
          setState("ready");
          return;
        }
        const ordersResponse = await fetch("/api/orders/");
        const ordersData = (await ordersResponse.json()) as { orders?: Order[] };
        setOrders(ordersData.orders ?? []);
        const subsResponse = await fetch("/api/subscriptions/");
        const subsData = (await subsResponse.json()) as { subscriptions?: Subscription[] };
        setSubscriptions(subsData.subscriptions ?? []);
        const membershipResponse = await fetch("/api/membership/");
        const membershipData = (await membershipResponse.json()) as {
          membership?: { membershipTier: string; membershipCycle: string; pointsBalance: number } | null;
        };
        if (membershipData.membership && isMembershipTier(membershipData.membership.membershipTier)) {
          setTier(membershipData.membership.membershipTier);
          setCycle(membershipData.membership.membershipCycle);
          setPoints(membershipData.membership.pointsBalance);
        }
        setState("ready");
      })
      .catch(() => setState("signed-out"));
  }, []);

  if (state === "loading") return <p className="px-5 py-16 text-center">Loading your account…</p>;
  if (state === "signed-out") return <SignInGate next="/account/" googleReady={googleReady} />;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1a5c3a]">ACCOUNT</p>
      <h1 className="mt-2 text-4xl">{label}</h1>
      <p className="mt-2 text-sm text-[#4d6558]">
        Orders and posted COAs stay on this account. Research use only.
      </p>
      <Button
        type="button"
        variant="outline"
        className="mt-4 h-10"
        onClick={async () => {
          await fetch("/api/auth/logout/", { method: "POST" });
          window.location.href = "/";
        }}
      >
        Sign out
      </Button>
      {!verified && (
        <div className="mt-4 rounded-xl border bg-[#f4f7f5] p-4 text-sm" data-testid="verify-banner">
          <p>Verify your email to open order history, the COA vault, subscriptions, membership, and points.</p>
          <a className="mt-2 inline-flex min-h-11 items-center underline" href={`/account/check-email/?email=${encodeURIComponent(accountEmail)}`}>Resend the verification link</a>
        </div>
      )}
      {verified && <>
      <h2 id="membership" className="mt-10 text-2xl">Membership & Points</h2>
      <div className="mt-4 rounded-xl border bg-white p-4">
        <p className="font-medium">{planName(tier, cycle)}</p>
        <p className="mt-1 text-sm text-[#4d6558]">{points} points</p>
        {tier !== "none" && (
          <ul className="mt-3 grid gap-1 text-sm">
            {membershipPerks[tier].filter((perk) => perk.included).map((perk) => (
              <li key={perk.label}>✓ {perk.label}</li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {(["member", "vip", "founder"] as const).map((choice) => (
            <Button key={choice} type="button" variant="outline" className="h-10" onClick={() => choosePlan(choice, "monthly", setTier, setCycle, setMembershipNote, setMembershipPayment)}>
              {choice === "member" ? "Member · Free" : choice === "vip" ? `VIP Monthly · ${moneyExact(membershipPrices.vip.monthly)}` : `Founder Monthly · ${moneyExact(membershipPrices.founder.monthly)}`}
            </Button>
          ))}
          <Button type="button" variant="outline" className="h-10" onClick={() => choosePlan("vip", "annual", setTier, setCycle, setMembershipNote, setMembershipPayment)}>VIP Annual · {moneyExact(membershipPrices.vip.annual)}</Button>
          <Button type="button" variant="outline" className="h-10" onClick={() => choosePlan("founder", "annual", setTier, setCycle, setMembershipNote, setMembershipPayment)}>Founder Annual · {moneyExact(membershipPrices.founder.annual)}</Button>
          {tier !== "none" && (
            <Button type="button" variant="outline" className="h-10" onClick={() => choosePlan("cancel", "monthly", setTier, setCycle, setMembershipNote, setMembershipPayment)}>Cancel plan</Button>
          )}
        </div>
        {membershipNote && <p className="mt-3 text-sm text-[#4d6558]">{membershipNote}</p>}
        {membershipPayment && (
          <div data-testid="membership-payment">
            <CardPayment
              clientSecret={membershipPayment.clientSecret}
              publishableKey={membershipPayment.publishableKey}
              orderNumber="membership"
              intro="Confirm the card to start this membership. Apple Pay and Google Pay show here when this browser and the Stripe account support them."
              doneMessage="Payment submitted. The plan turns on when Stripe confirms it."
              showWalletNote={false}
            />
          </div>
        )}
      </div>
      <h2 id="subscriptions" className="mt-10 text-2xl">Subscriptions</h2>
      {subscriptions.length === 0 ? (
        <p className="mt-4 text-[#4d6558]">No active subscriptions yet.</p>
      ) : (
        <ul className="mt-4 grid gap-4">
          {subscriptions.map((item) => (
            <li key={item.id} className="rounded-xl border bg-white p-4">
              <p className="font-medium">{item.name}</p>
              <p className="mt-1 text-sm text-[#4d6558]">
                {item.size} · {item.pack} × {item.quantity}
                {isCadence(item.cadence) ? ` · ${cadenceLabel(item.cadence)}` : ""} · {moneyExact(item.unitCents / 100)} per delivery
              </p>
              <p className="mt-1 text-sm capitalize text-[#184a3c]">{item.status}{item.nextDeliveryAt ? ` · Next ${new Date(item.nextDeliveryAt).toLocaleDateString()}` : ""}</p>
              {item.status !== "cancelled" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="h-10" onClick={() => updateSubscription(item.id, "skip", setSubscriptions)}>Skip next delivery</Button>
                  <Button type="button" variant="outline" className="h-10" onClick={() => updateSubscription(item.id, "pause", setSubscriptions)}>{item.status === "paused" ? "Resume" : "Pause"}</Button>
                  <Button type="button" variant="outline" className="h-10" onClick={() => updateSubscription(item.id, "cancel", setSubscriptions)}>Cancel</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-10 text-2xl">Orders</h2>
      {orders.length === 0 ? (
        <p className="mt-4 text-[#4d6558]">
          No orders yet.{" "}
          <Link href="/catalog/" className="underline">
            Shop peptides
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 grid gap-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-xl border bg-white p-4">
              <p className="flex flex-wrap justify-between gap-2 font-medium">
                <span>{order.number}</span>
                <span>{moneyExact(order.totalCents / 100)}</span>
              </p>
              <p className="mt-1 text-sm text-[#4d6558]">
                {new Date(order.createdAt).toLocaleString()} · {order.status.replaceAll("_", " ")} · {order.paymentMethod}
                {order.paymentDiscountCents > 0 ? " · 8% off applied" : ""}
              </p>
              <ul className="mt-3 text-sm">
                {order.lines.map((line) => (
                  <li key={line.id}>
                    {line.name} · {line.size} · {line.pack} × {line.quantity}
                    {line.lot ? ` · Lot ${line.lot}` : ""}
                    {line.coaPath ? <> · <a className="underline" href={line.coaPath}>Certificate</a></> : ""}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm">
                <Link href="/documents/" className="underline">
                  COAs
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
      </>}
    </div>
  );
}
