"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { categories as fallbackCategories } from "@/data/products";
import { fetchCategories } from "@/lib/products";
import { ArrowRight } from "lucide-react";

export default function Categories() {
  const [categoryList, setCategoryList] = useState(fallbackCategories);

  useEffect(() => {
    let active = true;
    fetchCategories().then((items) => {
      if (active) setCategoryList(items);
    });
    return () => {
      active = false;
    };
  }, []);
  return (
    <section id="categories" className="max-w-7xl mx-auto px-5 lg:px-8 py-14">
      <div className="flex justify-between items-center mb-7">
        <div>
          <p className="text-xs text-[#d65a55] font-semibold tracking-widest uppercase">
            Find Your Style
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-2">
            Shop by Category
          </h2>
        </div>

        <Link
          href="#products"
          className="text-sm text-[#c84d49] font-semibold flex items-center gap-2"
        >
          View All <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {categoryList.map((category) => (
          <Link
            href="#products"
            key={category.id}
            className="group rounded-2xl overflow-hidden p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            style={{ backgroundColor: category.color }}
          >
            <div className="h-32 sm:h-36 flex items-center justify-center">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition duration-300"
              />
            </div>

            <div className="mt-3">
              <h3 className="font-bold text-sm">
                {category.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {category.description}
              </p>
              <div className="mt-2 text-sm font-semibold">
                →
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
