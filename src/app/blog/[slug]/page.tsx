import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BlogCard from "@/components/BlogCard";
import AffiliateProductCard from "@/components/AffiliateProductCard";
import ShareButtons from "@/components/ShareButtons";
import {
  getAllArticleMetas,
  getArticleBySlug,
  getRelatedArticles,
} from "@/lib/blog";
import { formatTanggal } from "@/lib/format";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gayaaffiliatestore.vercel.app";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllArticleMetas().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      locale: "id_ID",
      publishedTime: article.date,
      authors: [article.author],
      images: [
        {
          url: article.cover,
          width: 1200,
          height: 900,
          alt: article.coverAlt,
        },
      ],
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article, 3);
  const url = `${SITE_URL}/blog/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: [article.cover],
    datePublished: article.date,
    dateModified: article.date,
    author: { "@type": "Organization", name: article.author, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "GAYA",
      slogan: "Gayamu, ceritamu.",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo/gaya-logo-utama.png`,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };

  return (
    <div className="min-h-screen bg-gaya-cream font-jost text-gaya-wine-dark">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <article className="mx-auto max-w-[72ch]">
          <header>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gaya-text">
              <Link href="/blog" className="transition hover:text-gaya-wine">
                Blog
              </Link>{" "}
              · {article.category}
            </p>
            <h1 className="mt-4 font-cormorant text-4xl font-semibold leading-[1.15] text-gaya-wine sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-4 text-sm text-gaya-text">
              Oleh {article.author} · {formatTanggal(article.date)} ·{" "}
              {article.readingTime}
            </p>
          </header>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.cover}
            alt={article.coverAlt}
            width={1200}
            height={900}
            className="mt-8 aspect-[16/9] w-full rounded-xl border border-gaya-blush object-cover"
          />

          <div className="mt-8 flex gap-3 rounded-xl border border-gaya-gold/60 bg-gaya-cream-light p-4 sm:p-5">
            <Info
              size={20}
              className="mt-0.5 shrink-0 text-gaya-gold"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed">
              Beberapa tautan di artikel ini adalah tautan afiliasi. Kalau
              kamu membeli lewat tautan tersebut, GAYA mungkin mendapat
              komisi tanpa biaya tambahan untukmu.
            </p>
          </div>

          <div className="mt-8">
            {article.blocks.map((block, i) =>
              block.type === "affiliate" ? (
                article.productName && article.productUrl ? (
                  <AffiliateProductCard
                    key={i}
                    name={article.productName}
                    price={article.productPrice ?? "[Harga: Rp—]"}
                    image={article.productImage ?? article.cover}
                    imageAlt={article.productName}
                    url={article.productUrl}
                  />
                ) : null
              ) : (
                <div
                  key={i}
                  className="gaya-article"
                  dangerouslySetInnerHTML={{ __html: block.html }}
                />
              ),
            )}
          </div>

          <footer className="mt-12 border-t border-gaya-blush/70 pt-6">
            <ShareButtons title={article.title} />
          </footer>
        </article>

        {related.length > 0 && (
          <section className="mt-16" aria-labelledby="related-heading">
            <h2
              id="related-heading"
              className="text-center font-cormorant text-3xl font-semibold text-gaya-wine"
            >
              Artikel terkait
            </h2>
            <div className="mx-auto mt-8 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <BlogCard key={rel.slug} article={rel} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
