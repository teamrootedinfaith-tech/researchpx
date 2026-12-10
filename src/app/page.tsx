import { FeaturedGrid } from "@/components/featured-grid";
import Link from "next/link";

const checks = [
  ["01", "Purity", "Share of the sample that is the target compound, by HPLC."],
  ["02", "Identity", "Confirms the compound matches the label."],
  ["03", "Net Content", "Measured milligrams vs the labeled amount."],
  ["04", "Heavy Metals", "Screen for lead, arsenic, cadmium and mercury."],
  ["05", "Sterility", "Screen for microbial contamination."],
  ["06", "Endotoxin", "Screen for bacterial endotoxins."],
  ["07", "Fentanyl Screen", "Screen for fentanyl contamination."],
  ["08", "Conformity Review", "Independent check that the product matches its spec and COA."],
] as const;

const ticker = [
  "99%+ Purity Guaranteed",
  "8x Third-Party Tested",
  "COA for every product",
  "100% US Verified",
  "Ships within 24 hours",
  "Discreet packaging",
  "Tracked shipping",
  "Research use only. 21+",
];

const compareRows = [
  "Certificate of Analysis for every product",
  "Third-party testing in accredited U.S. laboratories",
  "Eight checks, from purity to fentanyl screen",
  "Purity figure printed on the COA, matched to your lot",
  "Ships within 24 hours, with tracking",
  "Expedited and Next-Day options",
  "Discreet packaging",
  "Responsive support for orders and account questions",
];

function ShopLink({ href, children, tone = "green", wide = false }: { href: string; children: string; tone?: "green" | "line" | "black"; wide?: boolean }) {
  const toneClass =
    tone === "green"
      ? "bg-[#2bf28a] text-[#031a0e] shadow-[0_10px_44px_-8px_rgba(43,242,138,.3)]"
      : tone === "black"
        ? "bg-[#0a0a0a] text-white"
        : "border-2 border-white/20 text-white";
  return (
    <Link href={href} className={`inline-flex min-h-14 items-center justify-center rounded-full px-8 text-base font-extrabold ${wide ? "w-full md:w-auto" : ""} ${toneClass}`}>
      {children}
    </Link>
  );
}

function Strip({ kicker, text, href, label }: { kicker: string; text: string; href: string; label: string }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[20px] border border-dashed border-white/20 bg-white/[0.02] px-5 py-5 md:flex-row md:px-6">
      <p className="text-center text-lg font-bold md:text-left">
        <span className="mb-0.5 block font-mono text-[13px] font-bold tracking-[0.1em] text-[#2bf28a] uppercase">{kicker}</span>
        {text}
      </p>
      <ShopLink href={href} wide>{label}</ShopLink>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="home overflow-x-clip bg-[#0a0a0a] text-white">
      <section className="relative overflow-hidden border-b border-white/12">
        <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px) 0 0 / 100% 80px, linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px) 0 0 / 80px 100%" }} aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-6 px-5 py-8 md:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:py-6">
          <div className="home-copy">
            <p className="mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-2.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#2bf28a] uppercase before:h-0.5 before:w-8 before:bg-[#2bf28a] md:justify-start md:text-xs">
              Research‑Grade Peptides · Trusted Nationwide
            </p>
            <h1 className="text-[2.45rem] leading-[0.9] font-black uppercase sm:text-[3.4rem] md:text-[5.75rem]">
              Researched
              <br />
              &amp; <em className="text-[#2bf28a] not-italic">Verified.</em>
            </h1>
            <p className="mx-auto mt-5 max-w-[620px] text-lg text-[#d3d7d5] md:mx-0 md:text-xl">
              <strong className="text-white">Ready to ship.</strong> Research-grade compounds with a Certificate of Analysis for every product. 99%+ purity guaranteed through third-party 8x testing in US Labs.
            </p>
            <div className="home-actions mt-7 flex w-full flex-wrap items-center justify-center gap-3 md:justify-start">
              <ShopLink href="/catalog/" tone="green" wide>Shop now →</ShopLink>
              <ShopLink href="/documents/" tone="line" wide>View COAs</ShopLink>
            </div>
            <div className="home-ticket mx-auto mt-7 flex max-w-[640px] overflow-hidden rounded-[18px] bg-[#2bf28a] text-[#031a0e] shadow-[0_20px_60px_-20px_rgba(43,242,138,.3)] md:mx-0">
              <div className="flex items-center border-r-2 border-dashed border-[#031a0e]/55 px-5 py-4 font-black">
                <span className="text-5xl leading-none">25%</span>
                <span className="ml-1.5 text-left text-sm leading-tight font-black">OFF</span>
              </div>
              <div className="flex flex-1 flex-col justify-center px-4 py-3 text-left">
                <span className="font-mono text-[11px] font-extrabold tracking-[0.12em] uppercase">New year, new you</span>
                <b className="text-[15px] leading-tight">25% off your entire order.</b>
                <span className="mt-2 inline-block self-start rounded-lg border-2 border-dashed border-[#031a0e] px-2.5 py-0.5 font-mono text-[15px] font-extrabold tracking-[0.12em]">CODE “2027”</span>
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-[#cfd3d1] md:justify-start">
              {["8x tested", "99%+ purity", "COA for every product", "US labs", "Ships within 24 hours"].map((item) => (
                <li key={item}><span className="mr-1.5 font-black text-[#2bf28a]">✓</span>{item}</li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[11px] tracking-[0.12em] text-[#a3a8a5] uppercase">Research use only. 21+</p>
          </div>
          <div className="home-stage" aria-hidden="true">
            <div className="absolute top-1/2 left-[40%] size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/20 lg:size-[560px]" />
            <div className="absolute top-1/2 left-[40%] size-[190px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/12 lg:size-[400px]" />
            <img src="/images/partners/vial-px1.webp" alt="" className="home-vial bottom-10 left-0 h-[220px] w-auto -rotate-[9deg] lg:h-[380px]" />
            <img src="/images/partners/vial-px3.webp" alt="" className="home-vial top-2 right-0 h-[340px] w-auto rotate-[4deg] lg:top-6 lg:h-[640px]" />
            <div className="absolute top-[42%] right-8 left-10 h-0.5 bg-[#2bf28a] shadow-[0_0_18px_4px_rgba(43,242,138,.3)]">
              <span className="absolute top-[-24px] left-0 border border-[#2bf28a] bg-[#0a0a0a] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#2bf28a] uppercase">Purity · 99%+</span>
            </div>
            <p className="home-call absolute top-[38%] right-2 hidden rounded-md border border-white/20 bg-[#0a0a0a]/90 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase lg:block">
              <b className="mr-1.5 text-[#2bf28a]">Label</b>99% Purity
            </p>
            <p className="home-stamp absolute bottom-8 left-2 hidden -rotate-[14deg] rounded-lg border-[3px] border-[#2bf28a] bg-[#0a0a0a]/82 px-4 py-2 text-center font-black text-[#2bf28a] uppercase lg:block">
              COA<br />Verified
              <small className="mt-1 block font-mono text-[10px] tracking-[0.16em]">8x tested · US labs</small>
            </p>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b border-black bg-[#2bf28a] text-[#031a0e]">
        <div className="tick-track">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`} className="px-0 py-3.5 text-xl font-black whitespace-nowrap uppercase after:mx-7 after:opacity-60 after:content-['✦']">
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="border-b border-white/12 px-5 py-16 md:px-10 md:py-20">
        <div className="mx-auto w-full max-w-[1320px]">
          <ul className="grid overflow-hidden rounded-[22px] border border-white/20 md:grid-cols-3 lg:grid-cols-6">
            {[
              ["8x", "Third-Party Tested", "Eight critical quality checks."],
              ["99%+", "Purity Guaranteed", "Through third-party testing."],
            ].map(([figure, title, body]) => (
              <li key={title} className="flex min-h-[170px] flex-col border-white/12 bg-[#141414] p-6 md:border-r">
                <b className="text-[2.75rem] leading-none font-black text-[#2bf28a]">{figure}</b>
                <h3 className="mt-auto pt-4 text-base leading-tight font-extrabold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-snug text-[#a3a8a5]">{body}</p>
              </li>
            ))}
            {[
              ["COA for every product", "Open the results yourself."],
              ["100% US Verified", "Independent US labs."],
              ["Ships within 24 hours", "Tracked, with Expedited and Next-Day options."],
              ["Discreet packaging", "Packed for that order and sealed."],
            ].map(([title, body]) => (
              <li key={title} className="flex min-h-[170px] flex-col border-white/12 bg-[#141414] p-6 md:border-r md:last:border-r-0">
                <span className="grid size-9 place-items-center rounded-[10px] bg-[#2bf28a] text-[#031a0e]">✓</span>
                <h3 className="mt-auto pt-4 text-base leading-tight font-extrabold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-snug text-[#a3a8a5]">{body}</p>
              </li>
            ))}
          </ul>
          <Strip kicker="Tested. Packed. Tracked." text="Pick your vials. Use code “2027” for 25% off your entire order." href="/catalog/" label="Shop now →" />
        </div>
      </section>

      <div className="bg-[#2bf28a] text-[#031a0e]">
        <dl className="mx-auto grid w-full max-w-[1320px] md:grid-cols-3 md:px-10">
          {[
            ["99%+", "Purity Guaranteed"],
            ["8x", "Third-Party Tested"],
            ["100%", "US Verified"],
          ].map(([figure, label]) => (
            <div key={label} className="border-[#031a0e]/70 px-6 py-10 text-center md:border-r md:py-14 md:text-left md:last:border-r-0">
              <dt className="text-[4.5rem] leading-[0.82] font-black tracking-[-0.05em] md:text-[7rem]">{figure}</dt>
              <dd className="mt-4 font-mono text-[13px] font-extrabold tracking-[0.12em] uppercase">{label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="home-copy">
            <p className="mb-4 font-mono text-xs font-bold tracking-[0.12em] text-[#2bf28a] uppercase">Lab report card</p>
            <h2 className="text-5xl leading-[0.92] font-black uppercase md:text-7xl">
              Every product,
              <br />
              <span className="text-[#2bf28a]">8x tested.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[520px] text-lg text-[#d3d7d5] md:mx-0">
              Each product is tested by independent third-party US labs, and the results are on its Certificate of Analysis.
            </p>
            <div className="home-actions mt-7 flex w-full flex-wrap justify-center gap-3 md:justify-start">
              <ShopLink href="/documents/" wide>View COAs →</ShopLink>
              <ShopLink href="/catalog/" tone="line" wide>Shop the catalog</ShopLink>
            </div>
          </div>
          <div className="light-sheet relative rotate-[1.4deg] rounded-[10px] bg-[#f3f5f1] px-6 py-7 text-[#0a0a0a] shadow-[0_40px_90px_-20px_rgba(0,0,0,.9)] md:px-9">
            <p className="absolute -top-7 right-2 rotate-[9deg] rounded-lg border-[3px] border-[#2bf28a] bg-[#0a0a0a] px-3 py-2 text-center text-lg leading-none font-black text-[#2bf28a] uppercase">
              COA<br />Verified
            </p>
            <div className="flex items-start justify-between gap-4 border-b-[3px] border-[#0a0a0a] pb-4">
              <div>
                <b className="text-2xl leading-none font-black uppercase">Certificate of Analysis</b>
                <span className="mt-2 block font-mono text-[11px] tracking-[0.12em] text-[#5a605c] uppercase">Report card · eight checks · layout shown for illustration</span>
              </div>
              <p className="font-black">Research<span className="text-[#14342f]">PX</span></p>
            </div>
            <ol>
              {checks.map(([n, title, line]) => (
                <li key={n} className="grid grid-cols-[34px_1fr_26px] items-center gap-3 border-b border-black/15 py-2.5">
                  <span className="font-mono text-[13px] font-extrabold text-[#14342f]">{n}</span>
                  <span>
                    <span className="block text-[17px] leading-tight font-extrabold">{title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-[#4d534f]">{line}</span>
                  </span>
                  <span className="grid size-[26px] place-items-center rounded-full bg-[#2bf28a] text-[#031a0e]" aria-hidden="true">✓</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex flex-wrap justify-between gap-2 font-mono text-[10.5px] tracking-[0.1em] text-[#5a605c] uppercase">
              <span>Match the lot number on your vial</span>
              <span>See each product&apos;s COA for its results</span>
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 pt-4 pb-16 md:px-10" aria-labelledby="featured">
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <h2 id="featured" className="text-5xl leading-[0.92] font-black uppercase md:text-7xl">Featured<br />Products</h2>
              <p className="mt-4 text-lg text-[#a3a8a5]">Research compounds, third-party 8x tested</p>
            </div>
            <ShopLink href="/catalog/" tone="line" wide>See the catalog →</ShopLink>
          </div>
          <FeaturedGrid />
          <Strip kicker="Code “2027”" text="25% off your entire order. Ships within 24 hours." href="/catalog/" label="Shop the catalog →" />
        </div>
      </section>

      <section className="border-y border-white/12 bg-[#0f0f0f] px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-[1320px]">
          <h2 className="text-center text-5xl leading-[0.92] font-black uppercase md:text-left md:text-7xl">
            Why choose<br /><span className="text-[#2bf28a]">ResearchPX?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[660px] text-center text-lg text-[#a3a8a5] md:mx-0 md:text-left">Help with an order, a shipment you can track, and tests you can open.</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            <li className="rounded-[22px] border border-white/12 bg-[#141414] p-7">
              <h3 className="text-2xl font-black uppercase">Responsive Customer Support</h3>
              <p className="mt-3 text-[#b9bebb]">Our team is here to help with orders, product information and account questions.</p>
            </li>
            <li className="rounded-[22px] border border-white/12 bg-[#141414] p-7">
              <h3 className="text-2xl font-black uppercase">Fast Shipping</h3>
              <p className="mt-3 text-[#b9bebb]">Standard delivery in 2–3 business days, with Expedited and Next-Day options available. Every shipment includes tracking and ships within 24 hours.</p>
            </li>
            <li className="rounded-[22px] border border-[#2bf28a] bg-[linear-gradient(160deg,rgba(43,242,138,.14),#141414_55%)] p-7">
              <h3 className="text-2xl font-black uppercase">8x Tested in Accredited U.S. Laboratories</h3>
              <p className="mt-3 text-[#b9bebb]">Every product is independently screened across eight critical quality checks, so purity and potency are never left to chance.</p>
            </li>
          </ul>
          <div className="mt-12 overflow-hidden rounded-3xl border border-white/20 bg-[#141414]">
            <div className="grid grid-cols-[1.3fr_.8fr_.9fr] items-center border-b border-white/12">
              <div />
              <div className="bg-[#2bf28a] px-2 py-4 text-sm font-black text-[#031a0e] uppercase md:px-4 md:text-lg">ResearchPX</div>
              <div className="px-2 py-4 text-sm font-black text-[#a3a8a5] uppercase md:px-4 md:text-lg">Typical vendor</div>
            </div>
            {compareRows.map((row) => (
              <div key={row} className="grid grid-cols-[1.3fr_.8fr_.9fr] items-center border-t border-white/12 text-[13px] md:text-base">
                <div className="min-w-0 px-2 py-3 font-semibold md:px-4 md:py-4">{row}</div>
                <div className="flex items-center gap-1 border-x-2 border-[#2bf28a] bg-[#2bf28a]/10 px-2 py-3 font-extrabold text-[#2bf28a] md:px-4">✓ Yes</div>
                <div className="px-2 py-3 font-semibold text-[#7d8480] md:px-4">Varies</div>
              </div>
            ))}
          </div>
          <p className="mt-3 font-mono text-[11px] tracking-[0.08em] text-[#a3a8a5] uppercase">“Typical vendor” is a generic comparison, not any specific company.</p>
          <Strip kicker="Switch to verified" text="See what's different with your first order." href="/catalog/" label="Shop now →" />
        </div>
      </section>

      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-[1320px]">
          <h2 className="text-center text-5xl leading-[0.92] font-black uppercase md:text-left md:text-7xl">
            Questions,<br /><span className="text-[#2bf28a]">answered.</span>
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <article className="rounded-[20px] border border-white/12 bg-[#141414] p-7">
              <p className="font-mono text-xs tracking-[0.12em] text-[#2bf28a] uppercase">01 · COA</p>
              <h3 className="mt-3 text-2xl font-extrabold">What&apos;s a COA?</h3>
              <p className="mt-3 text-[#c3c8c5]">A Certificate of Analysis is the lab report for a product. Find the lot or batch number on your vial label, match the compound name and lot number on the certificate, then check the issuing laboratory, report date, and tests listed.</p>
            </article>
            <article className="rounded-[20px] border border-white/12 bg-[#141414] p-7">
              <p className="font-mono text-xs tracking-[0.12em] text-[#2bf28a] uppercase">02 · Testing</p>
              <h3 className="mt-3 text-2xl font-extrabold">How is it tested?</h3>
              <p className="mt-3 text-[#c3c8c5]">Each product is tested by independent third-party US labs across eight checks, and the results are on its Certificate of Analysis.</p>
              <ul className="mt-3 grid grid-cols-2 gap-1 text-sm text-[#c3c8c5]">
                {checks.map(([, title]) => (
                  <li key={title} className="before:mr-2 before:inline-block before:size-1.5 before:rounded-full before:bg-[#2bf28a] before:content-['']">{title}</li>
                ))}
              </ul>
            </article>
            <article className="rounded-[20px] border border-white/12 bg-[#141414] p-7">
              <p className="font-mono text-xs tracking-[0.12em] text-[#2bf28a] uppercase">03 · Shipping</p>
              <h3 className="mt-3 text-2xl font-extrabold">How fast does it ship?</h3>
              <p className="mt-3 text-[#c3c8c5]">Every order ships within 24 hours. Standard delivery is 2–3 business days, with Expedited and Next-Day options available. Every shipment includes tracking and is packed discreetly.</p>
            </article>
            <article className="rounded-[20px] border border-white/12 bg-[#141414] p-7">
              <p className="font-mono text-xs tracking-[0.12em] text-[#2bf28a] uppercase">04 · Research use</p>
              <h3 className="mt-3 text-2xl font-extrabold">Research use only?</h3>
              <p className="mt-3 text-[#c3c8c5]">Yes. Every ResearchPX listing is for laboratory research by people 21 or older. Not for human or veterinary use.</p>
            </article>
          </div>
          <Strip kicker="Still deciding?" text="Check a COA first, then pick your vial." href="/documents/" label="View COAs →" />
        </div>
      </section>

      <section className="overflow-hidden bg-[#2bf28a] text-[#031a0e]">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-8 px-5 py-16 md:px-10 lg:grid-cols-[1.35fr_.65fr] lg:py-20">
          <div className="text-center lg:text-left">
            <h2 className="text-6xl leading-[0.88] font-black uppercase md:text-[8rem]">Ready to<br />pick a vial.</h2>
            <p className="mx-auto mt-6 max-w-[640px] text-xl font-semibold lg:mx-0">
              <b>The catalog is live and ready to ship.</b> Every research compound you need, backed by a Certificate of Analysis and 8x third-party testing.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <ShopLink href="/catalog/" tone="black" wide>Shop all products →</ShopLink>
              <div className="flex items-center gap-3 rounded-[14px] bg-[#0a0a0a] px-5 py-3 text-white">
                <b className="text-3xl leading-none font-black text-[#2bf28a]">25%</b>
                <span className="text-left text-[13px] leading-tight font-bold">OFF YOUR<br />ENTIRE ORDER</span>
                <i className="rounded-md border-2 border-dashed border-[#2bf28a] px-2 py-0.5 font-mono text-sm font-extrabold tracking-[0.12em] text-[#2bf28a] not-italic">2027</i>
              </div>
            </div>
          </div>
          <div className="relative hidden h-[420px] lg:block" aria-hidden="true">
            <img src="/images/partners/vial-px1.webp" alt="" className="absolute bottom-0 left-0 w-[220px] -rotate-[8deg]" />
            <img src="/images/partners/vial-px3.webp" alt="" className="absolute right-0 bottom-4 w-[260px] rotate-[6deg]" />
          </div>
        </div>
      </section>
    </div>
  );
}
