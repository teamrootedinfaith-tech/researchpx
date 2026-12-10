"use client";

import { useAccount } from "@/app/account/_components/account-data";
import { ProductRail, StatusPill, VerifyBanner, cardClass } from "@/app/account/_components/account-bits";
import { SubscriptionActions } from "@/app/account/_components/overview";
import { moneyExact } from "@/lib/catalog";
import { cadenceLabel, isCadence } from "@/lib/subscribe";
import Link from "next/link";

export function SubscriptionsScreen() {
  const { user, subscriptions, updateSubscription } = useAccount();
  if (!user.emailVerified) return <VerifyBanner user={user} />;
  const active = subscriptions.filter((item) => item.status !== "cancelled");
  return (
    <section className="grid min-w-0 gap-4">
      <div>
        <h1 className="text-[22px] font-semibold">Subscriptions</h1>
        <p className="text-sm text-[#4d6558]">
          {active.length} active {active.length === 1 ? "subscription" : "subscriptions"}
        </p>
      </div>
      {subscriptions.length === 0 ? (
        <section className={`${cardClass} p-6`}>
          <p className="font-medium">No active subscriptions yet</p>
          <p className="text-sm text-[#4d6558]">A subscription can be started from the catalog when you are ready.</p>
          <Link href="/catalog/" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-4 text-sm">
            Shop the catalog
          </Link>
        </section>
      ) : (
        subscriptions.map((item) => (
          <section key={item.id} className={`${cardClass} p-4`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-[#4d6558]">
                  {item.size} · {item.pack} × {item.quantity}
                  {isCadence(item.cadence) ? ` · ${cadenceLabel(item.cadence)}` : ""}
                </p>
                <p className="mt-1 text-sm">{moneyExact((item.unitCents * item.quantity) / 100)} per delivery</p>
              </div>
              <div className="text-right">
                <StatusPill label={item.status === "cancelled" ? "Cancelled" : item.status === "paused" ? "Paused" : "Active"} tone={item.status === "cancelled" ? "grey" : item.status === "paused" ? "amber" : "green"} />
                {item.status !== "cancelled" && item.nextDeliveryAt && (
                  <p className="mt-2 text-sm text-[#4d6558]">
                    Next delivery
                    <span className="mt-1 block font-medium text-[#14342f]">
                      {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(item.nextDeliveryAt))}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <SubscriptionActions item={item} onAction={(action) => updateSubscription(item.id, action)} />
          </section>
        ))
      )}
      <ProductRail />
    </section>
  );
}
