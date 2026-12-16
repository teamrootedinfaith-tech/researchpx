import type { Metadata } from "next";
import { blogPosts } from "@/content/blog/posts";
import { blogAuthorLine } from "@/content/blog/render-note";
import { CtaBand } from "@/components/cta-band";
import { SectionHeader } from "@/components/section-header";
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
    <div>
      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[900px]">
          <SectionHeader as="h1" eyebrow="Blog" title="Notes from the catalog." sub="How to read a COA, and what it cannot tell you." />
          <p className="mt-2 text-sm text-[#4d6558] max-md:text-center">Research use only. Not for human or veterinary use. 21+.</p>
        </div>
      </section>
      <section className="bg-white px-6 py-6">
      <ul className="mx-auto grid w-full max-w-[900px] gap-4">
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
      </section>
      <CtaBand tone="sage" title="Need a certificate?" sub="Certificates of Analysis are available on request." href="/documents/#request" label="Request a COA" />
    </div>
  );
}
