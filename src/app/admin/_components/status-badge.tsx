const tones = {
  green: "bg-[#e7f6ee] text-[#146c43]",
  amber: "bg-[#fff4df] text-[#8a5a12]",
  red: "bg-[#fdecec] text-[#9b2c2c]",
  blue: "bg-[#e8f1ff] text-[#1d4e89]",
  grey: "bg-[#eef1f0] text-[#5c6b64]",
  outline: "border border-[#c9d4ce] bg-transparent text-[#4d6558]",
} as const;

type Tone = keyof typeof tones;

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

const paymentLabels: Record<string, { label: string; tone: Tone }> = {
  paid: { label: "Paid", tone: "green" },
  pending_zelle: { label: "Zelle pending", tone: "amber" },
  pending_card: { label: "Card pending", tone: "amber" },
  pending_bank: { label: "Bank pending", tone: "amber" },
  pending_crypto: { label: "Crypto pending", tone: "amber" },
  payment_failed: { label: "Failed", tone: "red" },
};

export function PaymentBadge({ status }: { status: string }) {
  const known = paymentLabels[status];
  return <StatusBadge label={known?.label ?? status} tone={known?.tone ?? "grey"} />;
}

export function FulfillmentBadge({ status, fulfillment }: { status: string; fulfillment: string }) {
  if (fulfillment === "shipped") return <StatusBadge label="Shipped" tone="green" />;
  if (fulfillment === "unfulfilled" && status === "paid") return <StatusBadge label="To ship" tone="blue" />;
  if (fulfillment === "unfulfilled") return <StatusBadge label="Not ready" tone="grey" />;
  return <StatusBadge label={fulfillment} tone="grey" />;
}

export function StockBadge({ onHand, low }: { onHand: number; low: boolean }) {
  if (onHand === 0) return <StatusBadge label="Out" tone="red" />;
  if (low) return <StatusBadge label="Low" tone="amber" />;
  return <StatusBadge label="OK" tone="green" />;
}
