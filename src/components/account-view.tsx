"use client";

import { SignInGate } from "@/components/sign-in-gate";
import { Button } from "@/components/ui/button";
import { moneyExact } from "@/lib/catalog";
import Link from "next/link";
import { useEffect, useState } from "react";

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

export function AccountView() {
  const [state, setState] = useState<"loading" | "signed-out" | "ready">("loading");
  const [label, setLabel] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch("/api/auth/me/")
      .then(async (response) => {
        if (!response.ok) {
          setState("signed-out");
          return;
        }
        const data = (await response.json()) as { user: { email: string | null; phone: string | null; name: string | null } };
        setLabel(data.user.name || data.user.email || data.user.phone || "Researcher");
        const ordersResponse = await fetch("/api/orders/");
        const ordersData = (await ordersResponse.json()) as { orders?: Order[] };
        setOrders(ordersData.orders ?? []);
        setState("ready");
      })
      .catch(() => setState("signed-out"));
  }, []);

  if (state === "loading") return <p className="px-5 py-16 text-center">Loading your account…</p>;
  if (state === "signed-out") return <SignInGate next="/account/" />;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#3d8a62]">ACCOUNT</p>
      <h1 className="mt-2 text-4xl">{label}</h1>
      <p className="mt-2 text-sm text-[#4d6558]">
        Orders and the certificates posted for those lots stay with this account. Materials are for laboratory research only.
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
      <h2 className="mt-10 text-2xl">Order history</h2>
      {orders.length === 0 ? (
        <p className="mt-4 text-[#4d6558]">
          No orders yet.{" "}
          <Link href="/catalog/" className="underline">
            Browse the catalog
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
                {order.paymentDiscountCents > 0 ? ` · ${moneyExact(order.paymentDiscountCents / 100)} payment discount` : ""}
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
                  Posted certificates
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
