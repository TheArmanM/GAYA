"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import {
  categories as fallbackCategories,
  products as fallbackProducts,
} from "@/data/products";
import { fetchCategories, fetchProducts } from "@/lib/products";
import ProductCard from "./ProductCard";

export default function ProductSection() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [productList, setProductList] = useState(fallbackProducts);
  const [categoryList, setCategoryList] = useState(fallbackCategories);

  useEffect(() => {
    let active = true;
    fetchProducts().then((items) => {
      if (active) setProductList(items);
    });
    fetchCategories().then((items) => {
      if (active) setCategoryList(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return productList.filter((product) => {
      const matchSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchCategory =
        activeCategory === "all" ||
        product.category === activeCategory;

      return matchSearch && matchCategory;
    });
  }, [search, activeCategory, productList]);

  return (
    <section id="products" className="max-w-7xl mx-auto px-5 lg:px-8 py-12">

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
        <div>
          <p className="text-xs text-[#d65a55] font-semibold tracking-widest uppercase">
            Our Collection
          </p>

          <h2 className="text-2xl sm:text-3xl font-bold mt-2">
            New Arrivals
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Temukan produk favoritmu dari berbagai marketplace.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full bg-white border border-[#eee2db] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#df625e] transition"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5">
        <SlidersHorizontal size={18} className="text-gray-500 shrink-0 mr-1" />

        <button
          onClick={() => setActiveCategory("all")}
          className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            activeCategory === "all"
              ? "bg-[#e6504b] text-white"
              : "bg-white border border-[#eee2db] text-gray-600 hover:border-[#e6504b]"
          }`}
        >
          All Products
        </button>

        {categoryList.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.slug)}
            className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              activeCategory === category.slug
                ? "bg-[#e6504b] text-white"
                : "bg-white border border-[#eee2db] text-gray-600 hover:border-[#e6504b]"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center mb-5">
        <p className="text-xs text-gray-500">
          Menampilkan {filteredProducts.length} produk
        </p>

        <span className="text-xs text-[#c84d49] font-medium">
          Curated with love ♥
        </span>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#eee2db] p-12 text-center">
          <Search size={32} className="mx-auto text-gray-300 mb-3" />
          <h3 className="font-bold">Produk tidak ditemukan</h3>
          <p className="text-sm text-gray-500 mt-2">
            Coba kata kunci atau kategori lainnya.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setActiveCategory("all");
            }}
            className="mt-4 text-sm text-[#d4534e] font-semibold"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </section>
  );
}
