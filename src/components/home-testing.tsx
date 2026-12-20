import Link from "next/link";
import type { ReactNode } from "react";

const stats = [
  ["99%+", "Purity Guaranteed"],
  ["Lab", "Third-Party Tested"],
  ["100%", "US Verified"],
] as const;

const tests: { n: string; title: string; line: string; icon: ReactNode }[] = [
  {
    n: "01",
    title: "Purity",
    line: "Share of the sample that is the target compound, by HPLC.",
    icon: <DropIcon />,
  },
  {
    n: "02",
    title: "Identity",
    line: "Confirms the compound matches the label.",
    icon: <TagIcon />,
  },
  {
    n: "03",
    title: "Net Content",
    line: "Measured milligrams vs the labeled amount.",
    icon: <ScaleIcon />,
  },
  {
    n: "04",
    title: "Heavy Metals",
    line: "Screen for lead, arsenic, cadmium and mercury.",
    icon: <ShieldIcon />,
  },
  {
    n: "05",
    title: "Sterility",
    line: "Screen for microbial contamination.",
    icon: <ScopeIcon />,
  },
  {
    n: "06",
    title: "Endotoxin",
    line: "Screen for bacterial endotoxins.",
    icon: <PulseIcon />,
  },
  {
    n: "07",
    title: "Fentanyl Screen",
    line: "Screen for fentanyl contamination.",
    icon: <BanIcon />,
  },
  {
    n: "08",
    title: "Conformity Review",
    line: "Independent check that the product matches its spec and COA.",
    icon: <CheckIcon />,
  },
];

export function HomeTesting() {
  return (
    <section id="home-testing" className="home-testing-in bg-[#f6f7f5] px-6 py-8" aria-labelledby="home-testing-title">
      <div className="mx-auto w-full max-w-[1200px]">
        <header className="max-w-3xl max-md:mx-auto max-md:text-center">
          <h2 id="home-testing-title" className="text-3xl leading-tight font-bold tracking-tight text-balance text-[#14342f] md:text-5xl">
            Every peptide is independently 3rd-party tested.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-balance text-[#3e574c] md:text-lg">
            Each product is tested by independent third-party US labs, and the results are on its{" "}
            <Link href="/lab-results/" className="font-semibold text-[#14342f] underline underline-offset-4">
              Certificate of Analysis
            </Link>
            .
          </p>
        </header>
        <dl className="mt-8 grid grid-cols-3 gap-3 md:gap-6">
          {stats.map(([figure, label]) => (
            <div key={label} className="text-center">
              <dt className="text-3xl font-bold tracking-tight text-[#184a3c] md:text-5xl">{figure}</dt>
              <dd className="mt-1 text-sm leading-snug text-[#3e574c] md:text-base">{label}</dd>
            </div>
          ))}
        </dl>
        <ol className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {tests.map((test) => (
            <li key={test.n} className="rounded-2xl border border-[#e3ebe6] bg-white p-4 shadow-[0_8px_24px_rgb(20_52_47/0.05)]">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-[#e7f3ea] text-[#184a3c]">{test.icon}</span>
                <span className="font-mono text-xs tracking-[0.14em] text-[#6d8378]">{test.n}</span>
              </div>
              <h3 className="mt-4 text-base font-bold tracking-tight text-[#14342f]">{test.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#3e574c]">{test.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function DropIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M12 3.8c2.8 3.4 5.2 6.4 5.2 9.3a5.2 5.2 0 1 1-10.4 0c0-2.9 2.4-5.9 5.2-9.3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M4.5 12.2 12.2 4.5h6.3v6.3l-7.7 7.7a1.6 1.6 0 0 1-2.3 0l-4-4a1.6 1.6 0 0 1 0-2.3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="15.2" cy="8.8" r="1" fill="currentColor" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M12 4.5v15M7 19.5h10M12 7.5 7.2 12M12 7.5 16.8 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.2 12c0 1.4-1 2.2-2.2 2.2S2.8 13.4 2.8 12L7.2 12Zm14 0c0 1.4-1 2.2-2.2 2.2S16.8 13.4 16.8 12h4.4Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M12 3.8 19 6.4v5.4c0 4.1-2.8 6.8-7 8.4-4.2-1.6-7-4.3-7-8.4V6.4L12 3.8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function ScopeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <circle cx="11" cy="11" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="m15 15 4.2 4.2M11 8.6v4.8M8.6 11h4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function PulseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M3.5 12h3.2l2-4.2 3.1 8.4 2.2-4.2H20.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BanIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.2 16.8 16.8 7.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M7 3.8h10A2.2 2.2 0 0 1 19.2 6v12.2A2.2 2.2 0 0 1 17 20.4H7A2.2 2.2 0 0 1 4.8 18.2V6A2.2 2.2 0 0 1 7 3.8Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="m8.2 12.1 2.4 2.4 5.2-5.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
