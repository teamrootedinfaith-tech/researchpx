export const coaChecks = [
  ["01", "Purity", "Share of the sample that is the target compound, by HPLC."],
  ["02", "Identity", "Confirms the compound matches the label."],
  ["03", "Net Content", "Measured milligrams vs the labeled amount."],
  ["04", "Heavy Metals", "Screen for lead, arsenic, cadmium and mercury."],
  ["05", "Sterility", "Screen for microbial contamination."],
  ["06", "Endotoxin", "Screen for bacterial endotoxins."],
  ["07", "Fentanyl Screen", "Screen for fentanyl contamination."],
  ["08", "Conformity Review", "Independent check that the product matches its spec and COA."],
] as const;

export function CoaQualityChecks() {
  return (
    <div className="mt-5 border-t pt-4">
      <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">8x tested · eight quality checks</p>
      <ol className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {coaChecks.map(([n, title, line]) => (
          <li key={n} className="flex items-start gap-2.5 text-sm">
            <span className="font-mono text-[12px] font-extrabold text-[#14342f]">{n}</span>
            <span>
              <span className="block leading-tight font-semibold">{title}</span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-[#4d534f]">{line}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CoaReportCard() {
  return (
    <div className="coa-card relative w-full max-w-[760px] overflow-hidden md:overflow-visible">
      <div className="light-sheet relative rounded-[10px] bg-[#f3f5f1] px-4 py-5 text-[#0a0a0a] shadow-[0_24px_60px_-24px_rgba(0,0,0,.9)] md:rotate-[1.2deg] md:px-9 md:py-7">
        <p className="mb-3 inline-block rotate-[2deg] rounded-lg border-[3px] border-[#2bf28a] bg-[#0a0a0a] px-3 py-1.5 text-center text-sm leading-none font-black text-[#2bf28a] uppercase md:absolute md:-top-7 md:right-2 md:mb-0 md:rotate-[9deg] md:text-lg">
          COA<br />Verified
        </p>
        <div className="flex items-start justify-between gap-4 border-b-[3px] border-[#0a0a0a] pb-4">
          <div className="min-w-0">
            <b className="text-xl leading-none font-black uppercase md:text-2xl">Certificate of Analysis</b>
            <span className="mt-2 block font-mono text-[10px] tracking-[0.12em] text-[#5a605c] uppercase md:text-[11px]">Report card · eight checks · layout shown for illustration</span>
          </div>
          <p className="shrink-0 font-black">Research<span className="text-[#14342f]">PX</span></p>
        </div>
        <ol>
          {coaChecks.map(([n, title, line]) => (
            <li key={n} className="grid grid-cols-[28px_minmax(0,1fr)_26px] items-start gap-2 border-b border-black/15 py-2.5 md:grid-cols-[34px_minmax(0,1fr)_26px] md:gap-3">
              <span className="font-mono text-[12px] font-extrabold text-[#14342f] md:text-[13px]">{n}</span>
              <span className="min-w-0">
                <span className="block text-[15px] leading-tight font-extrabold md:text-[17px]">{title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-[#4d534f]">{line}</span>
              </span>
              <span className="grid size-[22px] place-items-center rounded-full bg-[#2bf28a] text-[12px] text-[#031a0e] md:size-[26px]" aria-hidden="true">✓</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
