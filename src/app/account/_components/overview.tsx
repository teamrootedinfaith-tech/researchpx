"use client";

import { accountLabel, useAccount, welcomeTitle } from "@/app/account/_components/account-data";
import { EmptyOrders, ProductRail, StatusPill, VerifyBanner, buyAgain, cardClass, orderStatus, paymentLabel, placedStamp, pointsHint } from "@/app/account/_components/account-bits";
import { useCart } from "@/components/cart-provider";
import { getOption, moneyExact } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { membershipPerks, membershipPrices, type MembershipTier } from "@/lib/membership";
import { cadenceLabel, isCadence, subscribeUnitPrice } from "@/lib/subscribe";
import { Check, RefreshCw, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";

function soonestActive<T extends { status: string; nextDeliveryAt: string | null }>(items: T[]) {
  const active = items.filter((item) => item.status !== "cancelled");
  const dated = active
    .filter((item) => item.nextDeliveryAt)
    .sort((a, b) => new Date(a.nextDeliveryAt || 0).getTime() - new Date(b.nextDeliveryAt || 0).getTime());
  return dated[0] ?? active[0];
}

function planPrice(tier: MembershipTier, cycle: string) {
  if (tier === "none") return "Choose a plan to earn points";
  if (tier === "member") return "Free";
  const price = membershipPrices[tier];
  return cycle === "annual" ? `Annual · ${moneyExact(price.annual)}` : `Monthly · ${moneyExact(price.monthly)}`;
}

function planTitle(tier: MembershipTier, cycle: string) {
  if (tier === "none") return "No plan";
  const name = tier === "vip" ? "VIP" : tier === "founder" ? "Founder" : "Member";
  if (!cycle || tier === "member") return name;
  return `${name} ${cycle === "annual" ? "Annual" : "Monthly"}`;
}

export function Overview() {
  const { user, orders, subscriptions, tier, cycle, points, updateSubscription } = useAccount();
  const { bag, subscriptions: cartSubs, count, subtotal, setCartOpen, requestAdd } = useCart();
  if (!user.emailVerified) {
    return (
      <section>
        <h1 className="text-[28px] font-semibold break-words">{accountLabel(user)}</h1>
        <p className="mt-1 text-sm break-words text-[#4d6558]">Orders stay on this account. Certificates are available on request. Research use only. 21+.</p>
        <div className="mt-4">
          <VerifyBanner user={user} />
        </div>
      </section>
    );
  }
  const active = subscriptions.filter((item) => item.status !== "cancelled");
  const managed = soonestActive(subscriptions);
  const latest = orders[0];
  const bagLines = Object.entries(bag).flatMap(([sku, quantity]) => {
    const match = getOption(sku);
    if (!match) return [];
    return [{ sku, quantity, name: match.product.name, size: match.option.size, pack: match.option.pack, price: match.option.price, image: listedImage(sku, match.option.image) }];
  });
  return (
    <section className="grid min-w-0 gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] font-semibold break-words">{welcomeTitle(user)}</h1>
        <p className="mt-1 text-sm break-words text-[#4d6558]">Orders stay on this account. Certificates are available on request. Research use only. 21+.</p>
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Plan" value={planTitle(tier, cycle)} detail={planPrice(tier, cycle)} />
        <Kpi label="Points" value={String(points)} detail={pointsHint(points, tier)} />
        <Kpi label="Subscriptions" value={String(active.length)} detail={active.length === 0 ? "None yet" : managed?.nextDeliveryAt ? `Next delivery ${placedStamp(managed.nextDeliveryAt)}` : "None yet"} />
        <Kpi label="Orders" value={String(orders.length)} detail={orders.length === 0 ? "Shop peptides to place one" : `Latest ${placedStamp(latest.createdAt)}`} />
      </div>
      {managed && (
        <section className={`${cardClass} p-4`}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold">Manage subscription</h2>
            <Link href="/account/subscriptions/" className="text-sm text-[#184a3c] underline-offset-2 hover:underline">
              Details
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{managed.name}</p>
              <p className="text-sm text-[#4d6558]">
                {managed.size} · {managed.pack} × {managed.quantity}
                {isCadence(managed.cadence) ? ` · ${cadenceLabel(managed.cadence)}` : ""}
              </p>
              <p className="mt-1 text-sm">{moneyExact((managed.unitCents * managed.quantity) / 100)} per delivery</p>
            </div>
            <div className="text-right">
              <StatusPill label={managed.status === "paused" ? "Paused" : "Active"} tone={managed.status === "paused" ? "amber" : "green"} />
              {managed.nextDeliveryAt && (
                <p className="mt-2 text-sm text-[#4d6558]">
                  Next delivery
                  <span className="mt-1 block font-medium text-[#14342f]">
                    {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(managed.nextDeliveryAt))}
                  </span>
                </p>
              )}
            </div>
          </div>
          <SubscriptionActions item={managed} onAction={(action) => updateSubscription(managed.id, action)} />
        </section>
      )}
      {orders.length === 0 && active.length === 0 && bagLines.length === 0 ? <ProductRail /> : null}
      {(tier !== "none" || count > 0) && <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${cardClass} p-4`}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold">Your plan</h2>
            <Link href="/account/membership/" className="text-sm text-[#184a3c] underline-offset-2 hover:underline">
              Change plan
            </Link>
          </div>
          {tier === "none" ? (
            <div className="mt-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#e7f3ea] text-[#184a3c]">
                <Star className="size-5" />
              </span>
              <p className="mt-3 font-medium">No plan</p>
              <p className="text-sm text-[#4d6558]">Member is free. VIP and Founder add points and order perks.</p>
              <Link href="/account/membership/" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-4 text-sm">
                View plans
              </Link>
            </div>
          ) : (
            <div className="mt-3">
              <p className="flex items-center gap-2 font-medium">
                {planTitle(tier, cycle)} <StatusPill label="Current" tone="green" />
              </p>
              <p className="text-sm text-[#4d6558]">{planPrice(tier, cycle)} · {points.toLocaleString()} points</p>
              <ul className="mt-3 grid gap-1 text-sm">
                {membershipPerks[tier].filter((perk) => perk.included).map((perk) => (
                  <li key={perk.label} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 text-[#146c43]" />
                    {perk.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        {count > 0 ? (
          <section className={`${cardClass} p-4`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your cart</h2>
              <p className="text-sm text-[#4d6558]">{count} {count === 1 ? "item" : "items"}</p>
            </div>
            <ul className="mt-3 grid gap-3">
              {bagLines.map((line) => (
                <li key={line.sku} className="flex items-center gap-3 text-sm">
                  <img src={line.image} alt="" className="size-10 object-contain" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{line.name}</span>
                    <span className="text-[#4d6558]">
                      {line.size} · {line.pack} · {line.quantity}
                    </span>
                  </span>
                  <span>{line.price == null ? "—" : moneyExact(line.price * line.quantity)}</span>
                </li>
              ))}
              {cartSubs.map((line) => {
                const match = getOption(line.sku);
                const cadence = isCadence(line.cadence) ? cadenceLabel(line.cadence) : line.cadence;
                const price = match?.option.price == null ? null : subscribeUnitPrice(match.option.price) * line.quantity;
                return (
                  <li key={`${line.sku}-${line.cadence}`} className="flex items-center gap-3 text-sm">
                    {match?.option.image ? <img src={listedImage(match.option.sku, match.option.image)} alt="" className="size-10 bg-[#e2f0e8] object-cover" /> : null}
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{match?.product.name ?? line.sku}</span>
                      <span className="text-[#4d6558]">
                        {match?.option.size ?? "—"} · {match?.option.pack ?? "—"} · {cadence}
                      </span>
                    </span>
                    <span>{price == null ? "—" : moneyExact(price)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 flex justify-between border-t border-[#e3e8e5] pt-3 text-sm">
              <span>Subtotal</span>
              <span>{moneyExact(subtotal)}</span>
            </p>
            <button type="button" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#184a3c] text-sm font-medium text-white" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="size-4" /> View bag
            </button>
            <p className="mt-2 text-center text-xs text-[#4d6558]">Opens the store bag. Checkout is not in Account.</p>
          </section>
        ) : orders.length === 0 ? (
          <section className={`${cardClass} p-4`}>
            <h2 className="text-lg font-semibold">Subscriptions</h2>
            <span className="mt-4 flex size-10 items-center justify-center rounded-xl bg-[#e7f3ea] text-[#184a3c]">
              <RefreshCw className="size-5" />
            </span>
            <p className="mt-3 font-medium">No active subscriptions yet</p>
            <p className="text-sm text-[#4d6558]">A subscription can be started from the catalog when you are ready.</p>
            <Link href="/catalog/" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-4 text-sm">
              Shop the catalog
            </Link>
          </section>
        ) : null}
      </div>}
      {orders.length === 0 ? (
        <div className={tier === "none" && active.length === 0 ? "grid gap-4 lg:grid-cols-[1.4fr_1fr]" : ""}>
          <EmptyOrders />
          {tier === "none" && (
            <div className="grid content-start gap-4">
              <section className={`${cardClass} p-4`}>
                <h2 className="text-lg font-semibold">Membership</h2>
                <span className="mt-4 flex size-10 items-center justify-center rounded-xl bg-[#e7f3ea] text-[#184a3c]">
                  <Star className="size-5" />
                </span>
                <p className="mt-3 font-medium">No plan</p>
                <p className="text-sm text-[#4d6558]">Member is free. VIP and Founder add points and order perks.</p>
                <Link href="/account/membership/" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-4 text-sm">
                  View plans
                </Link>
              </section>
              {active.length === 0 && (
                <section className={`${cardClass} p-4`}>
                  <h2 className="text-lg font-semibold">Subscriptions</h2>
                  <span className="mt-4 flex size-10 items-center justify-center rounded-xl bg-[#e7f3ea] text-[#184a3c]">
                    <RefreshCw className="size-5" />
                  </span>
                  <p className="mt-3 font-medium">No active subscriptions yet</p>
                  <p className="text-sm text-[#4d6558]">A subscription can be started from the catalog when you are ready.</p>
                  <Link href="/catalog/" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-4 text-sm">
                    Shop the catalog
                  </Link>
                </section>
              )}
            </div>
          )}
        </div>
      ) : (
        <section className={`${cardClass} max-w-full overflow-hidden`}>
          <div className="flex items-center justify-between px-4 pt-4">
            <h2 className="text-lg font-semibold">Latest orders</h2>
            <Link href="/account/orders/" className="text-sm text-[#184a3c] underline-offset-2 hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-3 min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
                <tr className="border-b border-[#e3e8e5]">
                  <th className="px-4 py-2 font-medium">Order</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Total</th>
                  <th className="px-4 py-2 font-medium">Placed</th>
                  <th className="px-4 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 4).map((order) => {
                  const status = orderStatus(order.status);
                  return (
                    <tr key={order.id} className="border-b border-[#e3e8e5] last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/account/orders/${encodeURIComponent(order.number)}/`} className="font-mono underline-offset-2 hover:underline">
                          {order.number}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <StatusPill label={status.label} tone={status.tone} />
                          <span className="text-[#4d6558]">{paymentLabel(order.paymentMethod)}</span>
                          {order.paymentDiscountCents > 0 && <span className="text-xs text-[#4d6558]">8% off applied</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{moneyExact(order.totalCents / 100)}</td>
                      <td className="px-4 py-3 text-[#4d6558]">{placedStamp(order.createdAt, true)}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="h-10 min-h-10 rounded-lg border border-[#e3e8e5] px-3 text-sm" onClick={() => buyAgain(order.lines, requestAdd)}>
                          Buy again
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {orders.length > 0 || active.length > 0 || bagLines.length > 0 ? <ProductRail /> : null}
    </section>
  );
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className={`${cardClass} p-4`}>
      <p className="text-sm text-[#4d6558]">{label}</p>
      <p className="mt-1 text-2xl font-semibold break-words">{value}</p>
      <p className="text-sm break-words text-[#4d6558]">{detail}</p>
    </div>
  );
}

export function SubscriptionActions({ item, onAction }: { item: { status: string }; onAction: (action: "skip" | "pause" | "cancel") => void }) {
  if (item.status === "cancelled") return null;
  return (
    <div className="mt-4 grid gap-2 sm:grid-cols-3">
      <button type="button" className="h-16 rounded-xl border border-[#e3e8e5] text-sm" onClick={() => onAction("skip")}>
        Skip next delivery
      </button>
      <button type="button" className="h-16 rounded-xl border border-[#e3e8e5] text-sm" onClick={() => onAction("pause")}>
        {item.status === "paused" ? "Resume" : "Pause"}
      </button>
      <button type="button" className="h-16 rounded-xl border border-[#e3e8e5] text-sm text-[#9b2c2c]" onClick={() => onAction("cancel")}>
        Cancel
      </button>
    </div>
  );
}
