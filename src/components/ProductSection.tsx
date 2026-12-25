"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { categories, type Product } from "@/data/products";
import ProductCard from "./ProductCard";
import { productSlugs } from "@/lib/product-slug";

type Props = {
  initialProducts: Product[];
};

export default function ProductSection({ initialProducts }: Props) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const slugs = useMemo(() => productSlugs(initialProducts), [initialProducts]);
  // Kategori tanpa produk disembunyikan dari filter; otomatis muncul
  // lagi begitu ada produknya.
  const visibleCategories = useMemo(
    () =>
      categories.filter((category) =>
        initialProducts.some((product) => product.category === category.slug),
      ),
    [initialProducts],
  );

  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      const matchSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchCategory =
        activeCategory === "all" ||
        product.category === activeCategory;

      return matchSearch && matchCategory;
    });
  }, [search, activeCategory, initialProducts]);

  return (
    <section id="products" className="max-w-7xl mx-auto px-5 lg:px-8 py-8 sm:py-10">

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <p className="text-xs text-[#6E3447] font-semibold tracking-widest uppercase">
            Our Collection
          </p>

          <h2 className="text-2xl sm:text-3xl font-bold mt-2">
            New Arrivals
          </h2>

          <p className="text-sm text-[#8A5A68] mt-2">
            Temukan produk favoritmu dari berbagai marketplace.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A5A68]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full bg-white border border-[#E8C4C4]/70 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#6E3447] transition"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4">
        <SlidersHorizontal size={18} className="text-[#8A5A68] shrink-0 mr-1" />

        <button
          onClick={() => setActiveCategory("all")}
          className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            activeCategory === "all"
              ? "bg-[#6E3447] text-white"
              : "bg-white border border-[#E8C4C4]/70 text-[#8A5A68] hover:border-[#6E3447]"
          }`}
        >
          All Products
        </button>

        {visibleCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.slug)}
            className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              activeCategory === category.slug
                ? "bg-[#6E3447] text-white"
                : "bg-white border border-[#E8C4C4]/70 text-[#8A5A68] hover:border-[#6E3447]"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center mb-4">
        <p className="text-xs text-[#8A5A68]">
          Menampilkan {filteredProducts.length} produk
        </p>

        <span className="text-xs text-[#6E3447] font-medium">
          Curated with love ♥
        </span>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} slug={slugs.get(product.id)} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E8C4C4]/70 p-12 text-center">
          <Search size={32} className="mx-auto text-[#8A5A68] mb-3" />
          <h3 className="font-bold">Produk tidak ditemukan</h3>
          <p className="text-sm text-[#8A5A68] mt-2">
            Coba kata kunci atau kategori lainnya.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setActiveCategory("all");
            }}
            className="mt-4 text-sm text-[#6E3447] font-semibold"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </section>
  );
}
