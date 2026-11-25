import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Research policy",
  description:
    "ResearchPX materials are for laboratory research only. They are not for human or veterinary use, diagnosis, treatment, or personal consumption.",
  alternates: { canonical: "/research-policy/" },
};

export default function PolicyPage() {
  return (
    <div className="mx-auto w-full max-w-[800px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">RESEARCH POLICY</p>
      <h1 className="mt-2 text-5xl">Laboratory use only.</h1>
      <div className="mt-6 grid gap-4 text-lg leading-relaxed text-[#3e574c]">
        <p>
          ResearchPX lists materials for laboratory research. They are not for human or veterinary use, diagnosis,
          treatment, or personal consumption. Catalog quantities refer to material per vial.
        </p>
        <p>
          Ordering is restricted to adults purchasing for laboratory research. Product photographs identify catalog
          entries. Kisspeptin-10 and CJC-1295 (No DAC) do not have a bottle photograph yet. A lot number printed on a
          label is not the certificate. Actual packaging may differ.
        </p>
        <p>
          This site does not provide dosing, preparation, or administration instructions. It does not describe human
          outcomes, and it does not publish customer reviews.
        </p>
      </div>
      <ul className="mt-8 grid gap-2 text-sm">
        <li>
          <Link href="/catalog/" className="underline underline-offset-4">
            Browse the catalog
          </Link>
        </li>
        <li>
          <Link href="/documents/" className="underline underline-offset-4">
            Lot documents
          </Link>
        </li>
        <li>
          <Link href="/help/" className="underline underline-offset-4">
            Customer care
          </Link>
        </li>
      </ul>
    </div>
  );
}
