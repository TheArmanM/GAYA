import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Form Kirim Link Affiliate online (antrean di VPS) disajikan di domain
  // GAYA sendiri: gayaaffiliatestore.vercel.app/kirim-link
  async rewrites() {
    return [
      {
        source: "/kirim-link",
        destination: "https://creatorflowapp.online/kirim-link",
      },
      {
        source: "/kirim-link/:path*",
        destination: "https://creatorflowapp.online/kirim-link/:path*",
      },
    ];
  },
};

export default nextConfig;
