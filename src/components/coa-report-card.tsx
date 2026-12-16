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
