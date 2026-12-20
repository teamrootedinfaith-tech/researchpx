"use client";

export function CoaPreview({
  open,
  onClose,
  productName,
  purity,
  lab,
  date,
  lot,
  file,
  lotNote,
}: {
  open: boolean;
  onClose: () => void;
  productName: string;
  purity: string | null;
  lab: string | null;
  date: string | null;
  lot: string | null;
  file: string | null;
  lotNote: string | null;
}) {
  if (!open || !file) return null;
  const figure = purity ? (purity.endsWith("%") ? purity : `${purity}%`) : "Not printed";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={`${productName} certificate of analysis`}>
      <div className="max-h-[92vh] w-full max-w-[860px] overflow-auto rounded-2xl bg-white p-5 text-[#0e1712] shadow-xl md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-[#087a43] uppercase">Certificate of analysis</p>
            <h2 className="mt-2 text-2xl font-extrabold">{productName}</h2>
            {lotNote ? <p className="mt-1 text-sm font-semibold text-[#087a43]">{lotNote}</p> : null}
          </div>
          <button type="button" className="size-10 rounded-full text-xl" onClick={onClose} aria-label="Close">×</button>
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-[#56655c]">Laboratory</dt><dd className="font-semibold">{lab || "Independent laboratory"}</dd></div>
          <div><dt className="text-[#56655c]">Lot / sample code</dt><dd className="font-semibold">{lot || "On file"}</dd></div>
          <div><dt className="text-[#56655c]">Report date</dt><dd className="font-semibold">{date || "On file"}</dd></div>
          <div><dt className="text-[#56655c]">Measured purity</dt><dd className="font-semibold">{figure}</dd></div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-3">
          <a className="inline-flex h-11 items-center rounded-[10px] bg-[#087a43] px-4 text-sm font-bold text-white" href={file} target="_blank" rel="noreferrer">Open PDF</a>
          <a className="inline-flex h-11 items-center rounded-[10px] border border-[#087a43] px-4 text-sm font-bold text-[#087a43]" href={file} download>Download PDF</a>
        </div>
        <iframe title={`${productName} certificate PDF`} src={file} className="mt-4 h-[58vh] w-full rounded-xl border border-[#e6e1d8] bg-[#f7f7f5]" />
      </div>
    </div>
  );
}
