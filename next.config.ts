import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    const pages = [
      ["/products/retatrutide", "/products/px-3-rt/"],
      ["/products/tirzepatide", "/products/px-2-tz/"],
      ["/products/bacteriostatic-water", "/products/px-h20/"],
    ];
    const images = [
      ["Retatrutide_10mg.webp", "PX-3-RT_10mg.webp"],
      ["Retatrutide_30mg.webp", "PX-3-RT_30mg.webp"],
      ["Tirzepatide_10mg.webp", "PX-2-TZ_10mg.webp"],
      ["Tirzepatide_30mg.webp", "PX-2-TZ_30mg.webp"],
      ["Bacteriostatic_Water_3mL.webp", "PX-H20_3mL.webp"],
      ["Bacteriostatic_Water_10mL.webp", "PX-H20_10mL.webp"],
    ];
    const imagePaths = [
      ...images.flatMap(([from, to]) =>
        ["", "w720/", "vial-tight/"].map((dir) => [`/images/${dir}${from}`, `/images/${dir}${to}`]),
      ),
      ["/images/hero/Tirzepatide_30mg.webp", "/images/hero/PX-2-TZ_30mg.webp"],
    ];
    return [
      ...pages.flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `${source}/`, destination, permanent: true },
      ]),
      ...imagePaths.map(([source, destination]) => ({ source, destination, permanent: true })),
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
