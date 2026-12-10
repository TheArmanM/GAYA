/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { BlogArticleMeta } from "@/lib/blog";
import { formatTanggal } from "@/lib/format";

type Props = {
  article: BlogArticleMeta;
  variant?: "standard" | "featured";
};

function CategoryChip({ label }: { label: string }) {
  return (
    <span className="inline-block rounded-full bg-gaya-blush/50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gaya-wine">
      {label}
    </span>
  );
}

export default function BlogCard({ article, variant = "standard" }: Props) {
  const href = `/blog/${article.slug}`;
  const meta = `${formatTanggal(article.date)} · ${article.readingTime}`;

  if (variant === "featured") {
    return (
      <article className="group overflow-hidden rounded-xl border border-gaya-blush/60 bg-gaya-cream-light">
        <Link href={href} className="block md:grid md:grid-cols-2">
          <div className="overflow-hidden">
            <img
              src={article.cover}
              alt={article.coverAlt}
              loading="eager"
              width={1200}
              height={900}
              className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105 md:h-full md:aspect-auto"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-gaya-gold">
              Artikel Unggulan
            </span>
            <h2 className="mt-3 font-cormorant text-3xl font-semibold leading-tight text-gaya-wine decoration-gaya-gold decoration-2 underline-offset-4 group-hover:underline">
              {article.title}
            </h2>
            <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-gaya-wine-dark">
              {article.excerpt}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CategoryChip label={article.category} />
              <span className="text-sm text-gaya-text">{meta}</span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group overflow-hidden rounded-xl border border-gaya-blush/60 bg-gaya-cream-light transition hover:shadow-md">
      <Link href={href} className="block">
        <div className="overflow-hidden">
          <img
            src={article.cover}
            alt={article.coverAlt}
            loading="lazy"
            width={800}
            height={600}
            className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div className="p-5">
          <CategoryChip label={article.category} />
          <h3 className="mt-3 line-clamp-2 font-cormorant text-[22px] font-semibold leading-snug text-gaya-wine decoration-gaya-gold decoration-2 underline-offset-4 group-hover:underline">
            {article.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gaya-wine-dark">
            {article.excerpt}
          </p>
          <p className="mt-3 text-sm text-gaya-text">{meta}</p>
        </div>
      </Link>
    </article>
  );
}
