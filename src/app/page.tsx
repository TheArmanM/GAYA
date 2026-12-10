import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Categories from "@/components/Categories";
import ProductSection from "@/components/ProductSection";
import PromoBanner from "@/components/PromoBanner";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fffaf5]">

      {/* Navigation */}
      <Navbar />

      {/* Hero Banner */}
      <Hero />

      {/* Features */}
      <Features />

      {/* Product Categories */}
      <Categories />

      {/* New Arrivals */}
      <ProductSection />

      {/* Promotional Banner */}
      <PromoBanner />

      {/* Footer */}
      <Footer />

    </main>
  );
}
