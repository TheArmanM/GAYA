"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { BlogArticleMeta } from "@/lib/blog";
import BlogCard from "./BlogCard";

const FILTER_CATEGORIES = ["Semua", "Make Up", "Fashion", "Tips Gaya", "Review"];
const PAGE_SIZE = 3;

type Props = {
  articles: BlogArticleMeta[];
};

export default function BlogExplorer({ articles }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const isDefaultView = category === "Semua" && query.trim() === "";

  const pool = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCategory = category === "Semua" || a.category === category;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      if (!matchCategory || !matchQuery) return false;
      // Pada tampilan awal, artikel unggulan tampil terpisah di atas.
      if (isDefaultView && featured && a.slug === featured.slug) return false;
      return true;
    });
  }, [articles, query, category, isDefaultView, featured]);

  const visible = pool.slice(0, visibleCount);
  const hasMore = visibleCount < pool.length;

  function reset(nextQuery?: string, nextCategory?: string) {
    if (nextQuery !== undefined) setQuery(nextQuery);
    if (nextCategory !== undefined) setCategory(nextCategory);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div className="relative w-full max-w-xl">
          <label htmlFor="blog-search" className="sr-only">
            Cari artikel
          </label>
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gaya-text"
          />
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(e) => reset(e.target.value)}
            placeholder="Cari artikel, misalnya lipstik atau outfit…"
            className="min-h-[44px] w-full rounded-full border border-gaya-blush bg-gaya-cream-light py-3 pl-11 pr-4 text-[15px] text-gaya-wine-dark placeholder:text-gaya-text outline-none transition focus:border-gaya-gold"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori artikel"
        >
          {FILTER_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => reset(undefined, cat)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-sm font-medium tracking-wide transition ${
                  active
                    ? "border-gaya-wine bg-gaya-wine text-gaya-cream-light"
                    : "border-gaya-blush bg-gaya-cream-light text-gaya-wine hover:border-gaya-gold"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {isDefaultView && featured && (
        <div className="mt-8">
          <BlogCard article={featured} variant="featured" />
        </div>
      )}

      {pool.length > 0 ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((article) => (
              <BlogCard key={article.slug} article={article} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-gaya-wine px-8 text-sm font-medium tracking-wide text-gaya-wine transition hover:bg-gaya-wine hover:text-gaya-cream-light"
              >
                Muat lebih banyak
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-xl border border-gaya-blush bg-gaya-cream-light p-10 text-center">
          <p className="font-cormorant text-2xl font-semibold text-gaya-wine">
            Belum ada artikel yang cocok
          </p>
          <p className="mt-2 text-[15px] text-gaya-wine-dark">
            Coba kata kunci lain, atau lihat semua kategori.
          </p>
          <button
            type="button"
            onClick={() => reset("", "Semua")}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-gaya-wine px-6 text-sm font-medium text-gaya-cream-light transition hover:bg-gaya-wine-dark"
          >
            Tampilkan semua artikel
          </button>
        </div>
      )}
    </div>
  );
}
