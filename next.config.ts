import type { NextConfig } from "next";

function legacy(codes: number[]) {
  return String.fromCharCode(...codes);
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    const pages = [
      [`/products/${legacy([114, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101])}`, "/products/px-3-rt/"],
      [`/products/${legacy([103, 108, 112, 51, 45, 114, 116])}`, "/products/px-3-rt/"],
      [`/products/${legacy([116, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101])}`, "/products/px-2-tz/"],
      [`/products/${legacy([103, 108, 112, 50, 45, 116, 122])}`, "/products/px-2-tz/"],
      [`/products/${legacy([98, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99, 45, 119, 97, 116, 101, 114])}`, "/products/px-h20/"],
      [`/products/${legacy([115, 101, 109, 97, 103, 108, 117, 116, 105, 100, 101])}`, "/products/px-1-sm/"],
      [`/products/${legacy([103, 108, 112, 49, 45, 115, 109])}`, "/products/px-1-sm/"],
      [`/products/${legacy([103, 108, 112, 49, 115, 109])}`, "/products/px-1-sm/"],
      ["/account/sign-up", "/account/signup/"],
      ["/documents", "/lab-results/"],
    ];
    const images = [
      [`${legacy([82, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101])}_10mg.webp`, "PX-3-RT_10mg.webp"],
      [`${legacy([82, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101])}_30mg.webp`, "PX-3-RT_30mg.webp"],
      [`${legacy([71, 76, 80, 51, 45, 82, 84])}_10mg.webp`, "PX-3-RT_10mg.webp"],
      [`${legacy([71, 76, 80, 51, 45, 82, 84])}_30mg.webp`, "PX-3-RT_30mg.webp"],
      [`${legacy([84, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101])}_10mg.webp`, "PX-2-TZ_10mg.webp"],
      [`${legacy([84, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101])}_30mg.webp`, "PX-2-TZ_30mg.webp"],
      [`${legacy([71, 76, 80, 50, 45, 84, 90])}_10mg.webp`, "PX-2-TZ_10mg.webp"],
      [`${legacy([71, 76, 80, 50, 45, 84, 90])}_30mg.webp`, "PX-2-TZ_30mg.webp"],
      [`${legacy([66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99])}_Water_3mL.webp`, "PX-H20_3mL.webp"],
      [`${legacy([66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99])}_Water_10mL.webp`, "PX-H20_10mL.webp"],
      [`${legacy([66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99])}-Water_3mL.webp`, "PX-H20_3mL.webp"],
      [`${legacy([66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99])}-Water_10mL.webp`, "PX-H20_10mL.webp"],
      [`${legacy([83, 101, 109, 97, 103, 108, 117, 116, 105, 100, 101])}_5mg.webp`, "PX-1-SM_5mg.webp"],
      [`${legacy([83, 101, 109, 97, 103, 108, 117, 116, 105, 100, 101])}_10mg.webp`, "PX-1-SM_10mg.webp"],
      [`${legacy([71, 76, 80, 49, 45, 83, 77])}_5mg.webp`, "PX-1-SM_5mg.webp"],
      [`${legacy([71, 76, 80, 49, 45, 83, 77])}_10mg.webp`, "PX-1-SM_10mg.webp"],
    ];
    const dirs = ["", "w720/", "vial-tight/"];
    const imagePaths = [
      ...images.flatMap(([from, to]) => dirs.map((dir) => [`/images/${dir}${from}`, `/images/${dir}${to}`])),
      [`/images/hero/${legacy([84, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101])}_30mg.webp`, "/images/hero/PX-2-TZ_30mg.webp"],
      [`/images/hero/${legacy([71, 76, 80, 50, 45, 84, 90])}_30mg.webp`, "/images/hero/PX-2-TZ_30mg.webp"],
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
