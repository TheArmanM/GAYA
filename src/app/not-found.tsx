import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
  description:
    "Halaman yang kamu cari tidak ditemukan. Kembali ke etalase GAYA atau jelajahi blog kami.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-gaya-cream font-jost text-gaya-wine-dark">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-md text-center">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            404
          </p>
          <h1 className="mt-4 font-cormorant text-4xl font-semibold leading-tight text-gaya-wine sm:text-5xl">
            Halaman tidak ditemukan
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed">
            Tautan ini mungkin sudah berpindah atau tidak pernah ada.
            Yuk, kembali ke tempat yang ramai.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-full bg-gaya-wine px-7 text-sm font-medium tracking-wide text-gaya-cream-light transition hover:bg-gaya-wine-dark"
            >
              Ke Beranda
            </Link>
            <Link
              href="/blog"
              className="inline-flex min-h-[44px] items-center rounded-full border border-gaya-blush px-7 text-sm font-medium text-gaya-wine transition hover:border-gaya-gold"
            >
              Baca Blog
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
