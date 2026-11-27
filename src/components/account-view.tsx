"use client";

import { SignInGate } from "@/components/sign-in-gate";
import { Button } from "@/components/ui/button";
import { moneyExact } from "@/lib/catalog";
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
type Line = { id: string; name: string; size: string; pack: string; quantity: number; unitCents: number };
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

export function AccountView() {
  const [state, setState] = useState<"loading" | "signed-out" | "ready">("loading");
  const [label, setLabel] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  useEffect(() => {
    fetch("/api/auth/me/")
      .then(async (response) => {
        if (!response.ok) {
          setState("signed-out");
          return;
        }
        const data = (await response.json()) as { user: { email: string | null; phone: string | null; name: string | null } | null };
        if (!data.user) {
          setState("signed-out");
          return;
        }
        setLabel(data.user.name || data.user.email || data.user.phone || "Researcher");
        const ordersResponse = await fetch("/api/orders/");
        const ordersData = (await ordersResponse.json()) as { orders?: Order[] };
        setOrders(ordersData.orders ?? []);
        const subsResponse = await fetch("/api/subscriptions/");
        const subsData = (await subsResponse.json()) as { subscriptions?: Subscription[] };
        setSubscriptions(subsData.subscriptions ?? []);
        setState("ready");
      })
      .catch(() => setState("signed-out"));
  }, []);

  if (state === "loading") return <p className="px-5 py-16 text-center">Loading your account…</p>;
  if (state === "signed-out") return <SignInGate next="/account/" />;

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
    </div>
  );
}
