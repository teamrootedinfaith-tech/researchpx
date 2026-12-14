"use client";

import { ExpressCheckoutElement, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useEffect, useImperativeHandle, useState, type Ref } from "react";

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
  const [showExpress, setShowExpress] = useState(false);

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
      <div className={showExpress ? "" : "hidden"}>
      <ExpressCheckoutElement
        options={{
          paymentMethods: {
            link: "never",
            amazonPay: "never",
            klarna: "never",
            applePay: "auto",
            googlePay: "auto",
          },
        }}
        onReady={(event) => {
          const methods = event.availablePaymentMethods;
          const wallets = methods
            ? (["applePay", "googlePay"] as const).filter((name) => methods[name])
            : [];
          setShowExpress(wallets.length > 0);
          onWallets(wallets);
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
      </div>
      <div className="rounded-xl border border-[#dcdcd8] bg-white p-3">
        <PaymentElement
          options={{
            layout: { type: "tabs", defaultCollapsed: false },
            wallets: { link: "never", applePay: "auto", googlePay: "auto" },
          }}
        />
      </div>
    </div>
  );
}
