"use client";

import type { Certificate } from "@/data/certificates";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export function CoaLookup({ certificates }: { certificates: Certificate[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const needle = query.trim().toLowerCase();
  const matches = useMemo(() => {
    const rows = certificates
      .slice()
      .sort((a, b) => a.productName.localeCompare(b.productName) || b.date.localeCompare(a.date));
    if (!needle) return rows;
    return rows.filter((item) =>
      [item.productName, item.lot, item.lab, item.date, ...item.skus].join(" ").toLowerCase().includes(needle),
    );
  }, [certificates, needle]);

  return (
    <div>
      <label className="grid gap-2 text-sm font-semibold" htmlFor="lot-lookup">
        Look up a lot
        <input
          id="lot-lookup"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Lot number or peptide"
          className="h-12 rounded-[6px] border border-[#cad3ca] bg-white px-3 text-base font-normal"
        />
      </label>
      <p className="mt-3 text-sm text-[#4d6558]" role="status">
        {matches.length} posted {matches.length === 1 ? "certificate" : "certificates"}
        {needle ? ` matching “${query.trim()}”` : ""}.
      </p>
      <ul className="mt-4 grid gap-3">
        {matches.map((item) => (
          <li key={item.id} className="rounded-[9px] border border-[#d8ded5] bg-white p-4">
            <p className="font-mono text-[0.68rem] tracking-[0.14em] text-[#48745e] uppercase">{item.lab}</p>
            <h2 className="mt-1 text-xl font-[750] tracking-[-0.04em]">{item.productName}</h2>
            <p className="mt-2 text-sm text-[#3e574c]">
              Lot {item.lot} · {item.date}
              {item.purity ? ` · HPLC ${item.purity}% as printed` : " · Purity not printed"}
            </p>
            <p className="mt-1 text-sm text-[#4d6558]">{item.tests.join(" · ")}</p>
            <a href={item.file} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              Open PDF
            </a>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p className="mt-6 text-sm text-[#3e574c]">
          No posted certificate matches that.{" "}
          <Link href="/help/?topic=Lot%20documentation#inquiry" className="underline underline-offset-4">
            Ask for the file
          </Link>
          .
        </p>
      )}
    </div>
  );
}
