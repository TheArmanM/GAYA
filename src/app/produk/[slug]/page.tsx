/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGallery from "@/components/ProductGallery";
import { categories, type Product } from "@/data/products";
import { getSiteProducts } from "@/lib/server/sheet";
import { productPath, productSlugs } from "@/lib/product-slug";
import { sizedImageUrl } from "@/lib/images";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gayaaffiliatestore.vercel.app";

type Props = {
  params: Promise<{ slug: string }>;
};

function categoryName(product: Product): string {
  return (
    categories.find((c) => c.slug === product.category)?.name ??
    product.category ??
    "Produk"
  );
}

function formatRupiah(value: number): string {
  return `Rp${value.toLocaleString("id-ID")}`;
}

function productDescription(product: Product): string {
  const price =
    product.price > 0 ? ` seharga ${formatRupiah(product.price)}` : "";
  return `${product.name} — ${categoryName(product)} pilihan di etalase GAYA, tersedia di ${product.marketplace}${price}. Klik tombol beli untuk melihat detail, pilihan varian, dan ketersediaan terbaru di ${product.marketplace}.`;
}

async function findProduct(slug: string) {
  const products = await getSiteProducts();
  const slugs = productSlugs(products);
  const product = products.find((p) => slugs.get(p.id) === slug);
  return { products, slugs, product };
}

export async function generateStaticParams() {
  const products = await getSiteProducts();
  const slugs = productSlugs(products);
  return products.map((p) => ({ slug: slugs.get(p.id) as string }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await findProduct(slug);
  if (!product) notFound();

  const description = productDescription(product);
  const url = `${SITE_URL}${productPath(slug)}`;
  const image = sizedImageUrl(product.image, 1200);

  return {
    title: product.name,
    description,
    alternates: { canonical: productPath(slug) },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url,
      siteName: "GAYA",
      title: `${product.name} | GAYA`,
      description,
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | GAYA`,
      description,
      images: [image],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const { products, slugs, product } = await findProduct(slug);
  if (!product) notFound();

  const category = categoryName(product);
  const description = productDescription(product);
  const url = `${SITE_URL}${productPath(slug)}`;
  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 8);
  const hasDiscount =
    product.originalPrice != null && product.originalPrice > product.price;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    image: images.map((img) => sizedImageUrl(img, 1200)),
    category,
    url,
    ...(product.price > 0
      ? {
          offers: {
            "@type": "Offer",
            url: product.affiliateUrl,
            priceCurrency: "IDR",
            price: product.price,
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Produk",
        item: `${SITE_URL}/#products`,
      },
      { "@type": "ListItem", position: 3, name: category, item: `${SITE_URL}/#products` },
      { "@type": "ListItem", position: 4, name: product.name, item: url },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F6EEE8]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Navbar />

      <section className="mx-auto max-w-7xl px-5 pb-14 pt-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1 text-xs text-[#8A5A68]"
        >
          <Link href="/" className="transition hover:text-[#6E3447]">
            Beranda
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href="/#products" className="transition hover:text-[#6E3447]">
            Produk
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{category}</span>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="max-w-[220px] truncate font-medium text-[#3E1B28] sm:max-w-md">
            {product.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-12">
          <ProductGallery
            images={images}
            name={product.name}
            marketplace={product.marketplace}
            tags={product.tags}
          />

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6E3447]">
              {category}
            </p>
            <h1 className="mt-2 font-cormorant text-3xl font-semibold leading-tight text-[#3E1B28] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              {product.price > 0 && (
                <p className="text-2xl font-bold text-[#6E3447]">
                  {formatRupiah(product.price)}
                </p>
              )}
              {hasDiscount && (
                <p className="text-base text-[#8A5A68] line-through">
                  {formatRupiah(product.originalPrice as number)}
                </p>
              )}
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#3E1B28]">
                {product.marketplace}
              </span>
            </div>

            <p className="mt-5 leading-relaxed text-[#8A5A68]">{description}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#8A5A68]">
              Harga dan ketersediaan dapat berubah mengikuti toko di{" "}
              {product.marketplace}. Cek halaman produknya untuk info terbaru
              sebelum membeli.
            </p>

            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#6E3447] px-8 py-4 text-sm font-semibold tracking-wide text-white transition hover:bg-[#3E1B28] sm:w-auto sm:min-w-64"
            >
              <ExternalLink size={17} aria-hidden="true" />
              Beli di {product.marketplace}
            </a>

            <Link
              href="/#products"
              className="mt-4 inline-block text-sm font-semibold text-[#6E3447] transition hover:text-[#3E1B28]"
            >
              ← Kembali ke etalase
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6E3447]">
              {category}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#3E1B28] sm:text-3xl">
              Produk Terkait
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-[#E8C4C4]/60 bg-white transition duration-300 hover:shadow-xl"
                >
                  <Link
                    href={productPath(slugs.get(item.id) as string)}
                    aria-label={`Lihat detail ${item.name}`}
                    className="relative block overflow-hidden bg-[#F6EEE8]"
                  >
                    <img
                      src={sizedImageUrl(item.image, 800)}
                      alt={item.name}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[10px] text-[#3E1B28]">
                      {item.marketplace}
                    </span>
                  </Link>
                  <div className="p-3">
                    <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#3E1B28]">
                      <Link
                        href={productPath(slugs.get(item.id) as string)}
                        className="transition hover:text-[#6E3447]"
                      >
                        {item.name}
                      </Link>
                    </h3>
                    {item.price > 0 && (
                      <p className="mt-1.5 text-[13px] font-bold text-[#6E3447]">
                        {formatRupiah(item.price)}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
