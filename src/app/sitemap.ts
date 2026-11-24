import type { MetadataRoute } from "next";
import { catalog } from "@/data/catalog";
import { site } from "@/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/catalog/", "/documents/", "/shipping/", "/help/", "/research-policy/", ...catalog.map((product) => `/products/${product.slug}/`)];
  return paths.map((path) => ({
    url: `${site.url}${path || "/"}`,
    lastModified: new Date("2026-11-24"),
  }));
}
