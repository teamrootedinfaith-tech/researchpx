"use client";

import { ExpressCheckoutElement, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useEffect, useImperativeHandle, type Ref } from "react";

export type CheckoutCardHandle = {
  prepare: () => Promise<string | null>;
  confirm: (clientSecret: string) => Promise<string | null>;
};

export function CheckoutCard({
  amount,
  paymentsLive,
  handleRef,
  onWallets,
  onExpressPaid,
  createOrder,
}: {
  amount: number;
  paymentsLive: boolean;
  handleRef: Ref<CheckoutCardHandle>;
  onWallets: (methods: string[]) => void;
  onExpressPaid: (order: { clientSecret?: string }) => void;
  createOrder: () => Promise<{ clientSecret?: string; error?: string } | null>;
}) {
  const stripe = useStripe();
  const elements = useElements();

  useEffect(() => {
    if (!elements || amount < 50) return;
    elements.update({ amount, currency: "usd" });
  }, [amount, elements]);

  useImperativeHandle(handleRef, () => ({
    async prepare() {
      if (!paymentsLive) return null;
      if (!stripe || !elements) return "The card form is still loading.";
      const { error } = await elements.submit();
      return error?.message ?? null;
    },
    async confirm(clientSecret: string) {
      if (!paymentsLive) return null;
      if (!stripe || !elements) return "The card form is still loading.";
      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: { return_url: `${window.location.origin}/checkout/` },
        redirect: "if_required",
      });
      return error?.message ?? null;
    },
  }), [elements, paymentsLive, stripe]);

  return (
    <div className="grid gap-3" data-testid="payment-element">
      <ExpressCheckoutElement
        onReady={(event) => {
          const methods = event.availablePaymentMethods;
          if (!methods) {
            onWallets([]);
            return;
          }
          onWallets(
            (Object.entries(methods) as [string, boolean][])
              .filter(([, available]) => available)
              .map(([name]) => name),
          );
        }}
        onClick={(event) => {
          if (!paymentsLive) {
            event.reject();
            return;
          }
          event.resolve();
        }}
        onConfirm={async (event) => {
          if (!paymentsLive || !stripe || !elements) {
            event.paymentFailed({ message: "Payments are not live yet." });
            return;
          }
          const { error: submitError } = await elements.submit();
          if (submitError) {
            event.paymentFailed({ message: submitError.message });
            return;
          }
          const created = await createOrder();
          if (!created?.clientSecret) {
            event.paymentFailed({ message: created?.error || "The order could not be placed." });
            return;
          }
          const { error } = await stripe.confirmPayment({
            elements,
            clientSecret: created.clientSecret,
            confirmParams: { return_url: `${window.location.origin}/checkout/` },
            redirect: "if_required",
          });
          if (error) {
            event.paymentFailed({ message: error.message });
            return;
          }
          onExpressPaid(created);
        }}
      />
      <div className="rounded-xl border border-[#dcdcd8] bg-white p-3">
        <PaymentElement options={{ layout: { type: "tabs", defaultCollapsed: false } }} />
      </div>
    </div>
  );
}
