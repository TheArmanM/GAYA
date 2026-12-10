import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BlogExplorer from "@/components/BlogExplorer";
import BrandLogo from "@/components/BrandLogo";
import { getAllArticleMetas } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Blog GAYA — tips make up, padu padan fashion, dan review pilihan untuk menemani harimu. Ditulis santai, tanpa berlebihan.",
  openGraph: {
    title: "Blog | GAYA",
    description:
      "Tips make up, padu padan outfit, dan review pilihan dari GAYA.",
    type: "website",
    locale: "id_ID",
  },
};

export default function BlogPage() {
  const articles = getAllArticleMetas();

  return (
    <div className="min-h-screen bg-gaya-cream font-jost text-gaya-wine-dark">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <header className="text-center">
          <div className="flex justify-center">
            <BrandLogo variant="monogram" className="h-auto w-28 sm:w-32" alt="" />
          </div>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            Blog GAYA
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl font-cormorant text-4xl font-semibold leading-tight text-gaya-wine sm:text-5xl">
            Cerita dan tips untuk harimu
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed">
            Tips make up, padu padan outfit, dan review pilihan — ditulis
            santai dan jujur, untuk kamu yang sedang belajar berdandan
            maupun yang sudah punya ritual sendiri.
          </p>
        </header>

        <div className="mt-10">
          <BlogExplorer articles={articles} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
