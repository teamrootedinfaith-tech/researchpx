import type { MetadataRoute } from "next";
import { blogPosts } from "@/content/blog/posts";
import { catalog } from "@/data/catalog";
import { site } from "@/config";
import { isListed } from "@/lib/catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/catalog/", "/membership/", "/lab-results/", "/shipping/", "/help/", "/privacy/", "/terms/", "/research-policy/", "/partners/", "/blog/", ...blogPosts.map((post) => `/blog/${post.slug}/`), ...catalog.filter(isListed).map((product) => `/products/${product.slug}/`)];
  return paths.map((path) => ({
    url: `${site.url}${path || "/"}`,
    lastModified: new Date("2026-11-24"),
  }));
}
