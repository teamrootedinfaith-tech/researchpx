import type { MetadataRoute } from "next";
import { site } from "@/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (!site.readyForIndexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/account/", "/checkout/", "/api/", "/coas/"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
