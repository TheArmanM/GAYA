"use client";

import { useState } from "react";
import Link from "next/link";
import { categories, type Product } from "@/data/products";
import { ArrowRight } from "lucide-react";

type Props = {
  products: Product[];
};

export default function Categories({ products }: Props) {
  const [expanded, setExpanded] = useState(false);
  // Kategori tanpa produk tidak ditampilkan; otomatis muncul lagi
  // begitu ada produknya.
  const visibleCategories = categories.filter((category) =>
    products.some((product) => product.category === category.slug),
  );

  return (
    <section id="categories" className="max-w-7xl mx-auto px-5 lg:px-8 py-8 sm:py-10">
      <div className="flex justify-between items-center mb-5">
        <div>
          <p className="text-xs text-[#6E3447] font-semibold tracking-widest uppercase">
            Find Your Style
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-2">
            Shop by Category
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#6E3447]"
        >
          {expanded ? "Sembunyikan" : "View All"}
          <ArrowRight
            size={16}
            className={`transition-transform ${expanded ? "rotate-90" : ""}`}
          />
        </button>
      </div>

      <div
        className={
          expanded
            ? "grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7"
            : "flex snap-x gap-3 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        }
      >
        {visibleCategories.map((category) => {
          const count = products.filter(
            (product) => product.category === category.slug,
          ).length;

          return (
            <Link
              href="#products"
              key={category.id}
              className={`group overflow-hidden rounded-2xl p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                expanded ? "" : "w-32 shrink-0 snap-start sm:w-40"
              }`}
              style={{ backgroundColor: category.color }}
            >
              <div className="flex h-24 items-center justify-center sm:h-28">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-contain mix-blend-multiply transition duration-300 group-hover:scale-105"
                />
              </div>

              <div className="mt-2">
                <h3 className="text-sm font-bold leading-tight">{category.name}</h3>
                <p className="mt-1 text-xs text-[#8A5A68]">
                  {`${count} Items`}
                </p>
                <div className="mt-1.5 text-sm font-semibold">→</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
