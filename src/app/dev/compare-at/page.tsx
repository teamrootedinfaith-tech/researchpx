import { notFound } from "next/navigation";
import { ComparePrice } from "@/components/compare-price";

export const dynamic = "force-dynamic";

export default function CompareAtPreview() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="admin-root bg-[#f6f8f7] px-4 py-8 text-[#14342f]">
      <h1 className="text-[22px] font-semibold">Inventory preview</h1>
      <p className="mt-2 max-w-xl text-sm text-[#4d6558]">Local preview of Admin &gt; Inventory. Nothing here is saved.</p>
      <form className="mt-6 flex flex-wrap items-end gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4">
        <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
          On hand
          <input name="onHand" type="number" defaultValue={20} aria-label="PX-3-RT_10mg on hand" className="h-9 w-20 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
        </label>
        <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
          Low at
          <input name="threshold" type="number" defaultValue={5} aria-label="PX-3-RT_10mg low stock" className="h-9 w-20 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
        </label>
        <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
          Price
          <input name="price" type="number" min={0.01} step="0.01" required defaultValue="75.00" aria-label="PX-3-RT_10mg price" className="h-9 w-24 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
        </label>
        <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
          Compare at
          <input name="compareAt" type="number" min={0} step="0.01" defaultValue="100.00" aria-label="PX-3-RT_10mg compare at" className="h-9 w-24 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
        </label>
        <button type="button" className="h-9 rounded-lg bg-[#184a3c] px-3 text-xs font-medium text-white">Save</button>
      </form>
      <div className="mt-8 max-w-md rounded-[22px] border border-white/12 bg-[#0a0a0a] p-6 text-white">
        <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#2bf28a] uppercase">Compounds</p>
        <h2 className="mt-1 text-5xl font-black uppercase">PX 3-RT</h2>
        <p className="mt-3 text-4xl font-semibold">
          <ComparePrice price={75} compareCents={10000} />
          <span className="ml-2 text-base font-normal text-[#a3a8a5]">10 mg · $75.00 / vial</span>
        </p>
      </div>
    </div>
  );
}
