import type { Metadata } from "next";
import { blogPosts } from "@/content/blog/posts";
import { blogAuthorLine } from "@/content/blog/render-note";
import Link from "next/link";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Blog",
  description: "ResearchPX notes on certificates of analysis, chromatographic testing, lyophilized materials, and catalog compounds. Research use only. 21+.",
  alternates: { canonical: "/blog/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Blog",
    url: "https://researchpx.com/blog/",
  },
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto w-full max-w-[900px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">BLOG</p>
      <h1 className="mt-2 text-5xl font-[750] tracking-[-0.05em]">Notes from the catalog.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#3e574c]">
        Informational notes on laboratory documents and published peptide literature. Research use only. Not for human or veterinary use. 21+.
      </p>
      <ul className="mt-10 grid gap-4">
        {blogPosts.map((post) => (
          <li key={post.slug} className="rounded-xl border border-[#e3e8e5] bg-white p-5">
            <p className="font-mono text-xs text-[#4d6558]">{post.datePublished}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              <Link href={`/blog/${post.slug}/`} className="underline-offset-4 hover:underline">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">{post.description}</p>
            <p className="mt-3 text-xs text-[#4d6558]">{blogAuthorLine}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
