import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    const pages = [
      ["/products/retatrutide", "/products/px-3-rt/"],
      ["/products/glp3-rt", "/products/px-3-rt/"],
      ["/products/tirzepatide", "/products/px-2-tz/"],
      ["/products/glp2-tz", "/products/px-2-tz/"],
      ["/products/bacteriostatic-water", "/products/px-h20/"],
      ["/products/semaglutide", "/products/px-1-sm/"],
      ["/products/glp1-sm", "/products/px-1-sm/"],
      ["/products/glp1sm", "/products/px-1-sm/"],
      ["/account/sign-up", "/account/signup/"],
    ];
    const images = [
      ["Retatrutide_10mg.webp", "PX-3-RT_10mg.webp"],
      ["Retatrutide_30mg.webp", "PX-3-RT_30mg.webp"],
      ["GLP3-RT_10mg.webp", "PX-3-RT_10mg.webp"],
      ["GLP3-RT_30mg.webp", "PX-3-RT_30mg.webp"],
      ["Tirzepatide_10mg.webp", "PX-2-TZ_10mg.webp"],
      ["Tirzepatide_30mg.webp", "PX-2-TZ_30mg.webp"],
      ["GLP2-TZ_10mg.webp", "PX-2-TZ_10mg.webp"],
      ["GLP2-TZ_30mg.webp", "PX-2-TZ_30mg.webp"],
      ["Bacteriostatic_Water_3mL.webp", "PX-H20_3mL.webp"],
      ["Bacteriostatic_Water_10mL.webp", "PX-H20_10mL.webp"],
      ["Bacteriostatic-Water_3mL.webp", "PX-H20_3mL.webp"],
      ["Bacteriostatic-Water_10mL.webp", "PX-H20_10mL.webp"],
      ["Semaglutide_5mg.webp", "PX-1-SM_5mg.webp"],
      ["Semaglutide_10mg.webp", "PX-1-SM_10mg.webp"],
      ["GLP1-SM_5mg.webp", "PX-1-SM_5mg.webp"],
      ["GLP1-SM_10mg.webp", "PX-1-SM_10mg.webp"],
    ];
    const dirs = ["", "w720/", "vial-tight/"];
    const imagePaths = [
      ...images.flatMap(([from, to]) => dirs.map((dir) => [`/images/${dir}${from}`, `/images/${dir}${to}`])),
      ["/images/hero/Tirzepatide_30mg.webp", "/images/hero/PX-2-TZ_30mg.webp"],
      ["/images/hero/GLP2-TZ_30mg.webp", "/images/hero/PX-2-TZ_30mg.webp"],
    ];
    return [
      ...pages.flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `${source}/`, destination, permanent: true },
      ]),
      ...imagePaths.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    const hidden = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "private, no-store" },
    ];
    return [
      { source: "/admin", headers: hidden },
      { source: "/admin/:path*", headers: hidden },
      { source: "/api/admin", headers: hidden },
      { source: "/api/admin/:path*", headers: hidden },
    ];
  },
  images: { unoptimized: true },
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
