import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost } from "@/content/blog/posts";
import { referencesById } from "@/content/blog/references";
import { blogAuthorLine } from "@/content/blog/render-note";
import { CtaBand } from "@/components/cta-band";
import { SectionHeader } from "@/components/section-header";
import { site } from "@/config";
import Link from "next/link";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Blog" };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}/` },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}/`,
    },
  };
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)]+\))/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[([^\]]+)\]\((\/[^)]+)\)$/);
        if (!match) return <span key={index}>{part}</span>;
        return (
          <Link key={index} href={match[2]} className="underline underline-offset-4">
            {match[1]}
          </Link>
        );
      })}
    </>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();
  const url = `${site.url}/blog/${post.slug}/`;
  const references = referencesById(post.referenceIds);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    author: { "@type": "Organization", name: "ResearchPX" },
    publisher: { "@type": "Organization", name: "ResearchPX" },
    mainEntityOfPage: url,
    description: post.description,
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[760px]">
          <SectionHeader as="h1" eyebrow="Blog" title={post.title} sub={post.description} />
          <p className="mt-2 text-sm text-[#4d6558] max-md:text-center">
            <Link href="/blog/" className="underline underline-offset-4">{blogAuthorLine}</Link> · {post.datePublished}
          </p>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[760px] bg-white px-6 py-6 text-left">
      {post.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="mt-3 leading-relaxed text-[#3e574c]">
              <RichText text={paragraph} />
            </p>
          ))}
        </section>
      ))}
      {post.related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight">On this site</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {post.related.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-tight">References</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#3e574c]">
          {references.map((item) => (
            <li key={item.id}>
              {item.text}{" "}
              <a href={item.href} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                Source
              </a>
            </li>
          ))}
        </ol>
      </section>
      <p className="mt-10 text-sm text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
      </div>
      <CtaBand tone="sage" title="Need a certificate?" sub="Certificates of Analysis are available on request." href="/documents/#request" label="Request a COA" secondaryHref="/blog/" secondaryLabel="More notes" />
    </article>
  );
}
