import Link from "next/link";

const cards = [
  {
    title: "Responsive Customer Support",
    body: "Our team is here to help with orders, product information and account questions.",
    href: "/help/",
    label: "Contact support",
    panel: "support" as const,
  },
  {
    title: "Fast Shipping",
    body: "Standard delivery in 2–3 business days, with Expedited and Next-Day options available. Every shipment includes tracking and ships within 24 hours.",
    href: "/shipping/",
    label: "Shipping policy",
    panel: "shipping" as const,
  },
  {
    title: "Independently tested by a third-party laboratory",
    body: "Every product is independently screened across eight critical quality checks, so purity and potency are never left to chance.",
    href: "#home-testing",
    label: "See the eight tests",
    panel: "tests" as const,
  },
];

export function HomeWhy() {
  return (
    <section id="why-researchpx" className="bg-white px-6 py-8" aria-labelledby="why-researchpx-title">
      <div className="mx-auto w-full max-w-[1200px]">
        <header className="max-w-2xl max-md:mx-auto max-md:text-center">
          <h2 id="why-researchpx-title" className="text-3xl leading-tight font-bold tracking-tight text-balance text-[#14342f] md:text-5xl">
            Why choose ResearchPX?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-balance text-[#3e574c] md:text-lg">
            Help with an order, a shipment you can track, and tests you can open.
          </p>
        </header>
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <li key={card.title} className="flex flex-col overflow-hidden rounded-3xl border border-[#e3ebe6] bg-white shadow-[0_10px_28px_rgb(20_52_47/0.05)]">
              <Panel kind={card.panel} />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-bold tracking-tight text-[#14342f]">{card.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#3e574c]">{card.body}</p>
                <Link href={card.href} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#184a3c] underline-offset-4 hover:underline">
                  {card.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Panel({ kind }: { kind: "support" | "shipping" | "tests" }) {
  if (kind === "tests") {
    return (
      <div className="grid grid-cols-4 gap-2 bg-[#eef3ef] px-5 py-6" aria-hidden="true">
        {["01", "02", "03", "04", "05", "06", "07", "08"].map((n) => (
          <span key={n} className="grid h-10 place-items-center rounded-xl bg-white font-mono text-xs font-semibold text-[#184a3c] shadow-[0_4px_12px_rgb(20_52_47/0.06)]">
            {n}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className={`grid h-36 place-items-center ${kind === "support" ? "bg-[#e7f3ea]" : "bg-[#14342f]"}`} aria-hidden="true">
      {kind === "support" ? <SupportMark /> : <ShipMark />}
    </div>
  );
}

function SupportMark() {
  return (
    <svg viewBox="0 0 120 72" className="h-16 w-28 text-[#184a3c]">
      <rect x="8" y="10" width="64" height="40" rx="12" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 26h32M24 36h20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="86" cy="30" r="16" fill="#ffffff" stroke="currentColor" strokeWidth="2.4" />
      <path d="M86 22.5v8.5l5 3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ShipMark() {
  return (
    <svg viewBox="0 0 140 72" className="h-16 w-32 text-[#e7f3ea]">
      <path d="M8 46h78V22H48L28 36H8v10Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M86 34h22l14 12v8H86" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="36" cy="52" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="104" cy="52" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M18 16h28" fill="none" stroke="#7dbea0" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
