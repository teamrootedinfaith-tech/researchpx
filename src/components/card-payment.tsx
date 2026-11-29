"use client";

import { Button } from "@/components/ui/button";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useMemo, useState } from "react";

export function CardPayment({
  clientSecret,
  publishableKey,
  orderNumber,
  intro,
  doneMessage,
  showWalletNote = true,
}: {
  clientSecret: string;
  publishableKey: string;
  orderNumber: string;
  intro?: string;
  doneMessage?: string;
  showWalletNote?: boolean;
}) {
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <div className="mt-6 rounded-xl border bg-white p-5" data-testid="card-payment">
      <p className="text-sm text-[#4d6558]">
        {intro ?? `Order ${orderNumber} is waiting on the card payment. Apple Pay shows here when this browser and the Stripe account support it.`}
      </p>
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <CardConfirm doneMessage={doneMessage} />
      </Elements>
      {showWalletNote && (
        <p className="mt-3 text-xs text-[#4d6558]">Apple Pay and Google Pay are inside this card form. It is shown only after the research-use attestation and the terms were accepted.</p>
      )}
    </div>
  );
}

function CardConfirm({ doneMessage }: { doneMessage?: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (done) {
    return <p className="mt-4 text-sm">{doneMessage ?? "Payment submitted. The order is marked paid when Stripe confirms it."}</p>;
  }

  return (
    <form
      className="mt-4 grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!stripe || !elements) return;
        setBusy(true);
        setError("");
        const result = await stripe.confirmPayment({
          elements,
          redirect: "if_required",
          confirmParams: { return_url: `${window.location.origin}/account/` },
        });
        setBusy(false);
        if (result.error) {
          setError(result.error.message || "The card payment did not go through.");
          return;
        }
        setDone(true);
      }}
    >
      <PaymentElement />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-11" disabled={!stripe || busy}>
        {busy ? "Confirming…" : "Pay with card"}
      </Button>
    </form>
  );
}
