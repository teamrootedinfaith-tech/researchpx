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
      <p className="text-[13px] font-medium tracking-[0.14em] text-[#1b4a38] max-md:text-center">Research use</p>
      <h1 className="mt-2 text-[34px] font-bold tracking-tight max-md:text-center md:text-5xl">Research Use Only Policy</h1>
      <div className="mt-6 grid gap-4 text-lg leading-relaxed text-[#3e574c]">
        <p>
          Research-grade materials. Not for human or veterinary use. Not for diagnosis, treatment, or personal
          consumption. Amounts are per vial.
        </p>
        <p>
          Visitors confirm they are 21 or older. Orders are for laboratory research only. Photos identify the catalog vial. A lot number on a label is not the COA. Packaging can differ from the photo.
        </p>
        <p>No dosing. No preparation steps. No human outcomes. No reviews.</p>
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
