import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Categories from "@/components/Categories";
import ProductSection from "@/components/ProductSection";
import PromoBanner from "@/components/PromoBanner";
import Footer from "@/components/Footer";
import { getSiteProducts } from "@/lib/server/sheet";

export default async function Home() {
  const products = await getSiteProducts();
  return (
    <main className="min-h-screen bg-[#fffaf5]">

      {/* Navigation */}
      <Navbar />

      {/* Hero Banner */}
      <Hero />

      {/* Features */}
      <Features />

      {/* Product Categories */}
      <Categories products={products} />

      {/* New Arrivals */}
      <ProductSection initialProducts={products} />

      {/* Promotional Banner */}
      <PromoBanner />

      {/* Footer */}
      <Footer />

    </main>
  );
}
