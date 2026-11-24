import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-20">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">404</p>
      <h1 className="mt-2 text-5xl">That page is not in the catalog.</h1>
      <p className="mt-4 text-[#3e574c]">The address does not match a ResearchPX page. Try the catalog or customer care.</p>
      <div className="mt-6 flex gap-4">
        <Link href="/catalog/" className="underline underline-offset-4">
          Catalog
        </Link>
        <Link href="/" className="underline underline-offset-4">
          Home
        </Link>
      </div>
    </div>
  );
}
