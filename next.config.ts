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
  // Halaman tersembunyi disajikan di domain GAYA sendiri:
  // /nitip = form Kirim Link Affiliate online (antrean di VPS),
  // /singdue = dashboard/login admin (route aslinya tetap src/app/admin).
  async rewrites() {
    return [
      {
        source: "/nitip",
        destination: "https://creatorflowapp.online/kirim-link",
      },
      {
        source: "/nitip/:path*",
        destination: "https://creatorflowapp.online/kirim-link/:path*",
      },
      {
        source: "/singdue",
        destination: "/admin",
      },
      {
        source: "/singdue/:path*",
        destination: "/admin/:path*",
      },
    ];
  },
  // Alamat admin lama ditutup supaya tidak ketemu pemindai path.
  async redirects() {
    return [
      {
        source: "/admin",
        destination: "/",
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: "/",
        permanent: false,
      },
      {
        source: "/kirim-link",
        destination: "/",
        permanent: false,
      },
      {
        source: "/kirim-link/:path*",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
