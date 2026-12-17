"use client";

export function CoaPreview({
  open,
  onClose,
  productName,
  purity,
  lab,
  date,
}: {
  open: boolean;
  onClose: () => void;
  productName: string;
  purity: string | null;
  lab: string | null;
  date: string | null;
}) {
  if (!open) return null;
  const figure = purity ? (purity.endsWith("%") ? purity : `${purity}%`) : "Not printed";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Certificate preview">
      <div className="max-h-[90vh] w-full max-w-[640px] overflow-auto rounded-2xl bg-white p-6 text-[#0e1712] shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-[#087a43] uppercase">Certificate preview</p>
            <h2 className="mt-2 text-2xl font-extrabold">{productName}</h2>
          </div>
          <button type="button" className="size-10 rounded-full text-xl" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="mt-3 text-sm text-[#56655c]">This is a placeholder. The full certificate is not posted here. Ask for it and we will send it directly.</p>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-[#56655c]">Laboratory</dt><dd className="font-semibold">{lab || "Independent laboratory"}</dd></div>
          <div><dt className="text-[#56655c]">Report date</dt><dd className="font-semibold">{date || "On file"}</dd></div>
          <div><dt className="text-[#56655c]">HPLC purity as printed</dt><dd className="font-semibold">{figure}</dd></div>
          <div><dt className="text-[#56655c]">Status</dt><dd className="font-semibold">Preview only</dd></div>
        </dl>
      </div>
    </div>
  );
}
