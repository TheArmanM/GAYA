import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  getSiteBundles,
  type ResolvedBundle,
  type ResolvedBundleItem,
} from "@/lib/server/sheet";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "GAYA Kita — Style Your Outfit",
  description:
    "Special Collection GAYA Kita: padu padan kerudung, pakaian, sampai sepatu yang sudah kami style jadi satu gaya utuh. Berganti setiap season mengikuti kurasi terbaru kami.",
  openGraph: {
    title: "GAYA Kita — Style Your Outfit | GAYA",
    description:
      "Padu padan pilihan GAYA: dari kerudung, pakaian, sampai sepatu — satu gaya utuh dalam satu halaman.",
    type: "website",
    locale: "id_ID",
  },
};

function GoldSparkle({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BundleItemCard({ item }: { item: ResolvedBundleItem }) {
  const { product } = item;

  if (!product) {
    return (
      <article className="rounded-xl border border-dashed border-gaya-blush bg-gaya-cream-light p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-gaya-gold">
          {item.role}
        </p>
        <p className="mt-2 font-cormorant text-lg font-semibold leading-snug text-gaya-wine">
          {item.placeholderName ?? "[Nama Produk]"}
        </p>
        <p className="mt-1 text-sm text-gaya-text">[Rp—]</p>
        <span className="mt-3 inline-flex min-h-[36px] items-center rounded-full bg-gaya-blush/50 px-4 text-xs font-medium text-gaya-wine">
          Produk menyusul
        </span>
      </article>
    );
  }

  return (
    <article className="overflow-hidden rounded-xl border border-gaya-blush/60 bg-gaya-cream-light">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        width={480}
        height={600}
        className="aspect-[4/5] w-full object-cover"
      />
      <div className="p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-gaya-gold">
          {item.role}
        </p>
        <h3 className="mt-1 line-clamp-2 font-cormorant text-lg font-semibold leading-snug text-gaya-wine">
          {product.name}
        </h3>
        <p className="mt-1 text-sm font-medium text-gaya-wine-dark">
          Rp{product.price.toLocaleString("id-ID")}
          {product.originalPrice && (
            <span className="ml-2 text-xs font-normal text-gaya-text line-through">
              Rp{product.originalPrice.toLocaleString("id-ID")}
            </span>
          )}
        </p>
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gaya-wine px-5 text-sm font-medium text-gaya-cream-light transition hover:bg-gaya-wine-dark"
        >
          <ExternalLink size={15} aria-hidden="true" />
          Lihat Produk
        </a>
        <p className="mt-2 text-[11px] text-gaya-text">{product.marketplace}</p>
      </div>
    </article>
  );
}

function BundleSection({
  bundle,
  index,
}: {
  bundle: ResolvedBundle;
  index: number;
}) {
  const firstProduct = bundle.items.find((i) => i.product)?.product ?? null;
  const coverSrc = bundle.cover || firstProduct?.image || "";
  const flip = index % 2 === 1;

  return (
    <section aria-labelledby={`look-${bundle.id}`} className="py-10 sm:py-12">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className={`min-w-0 ${flip ? "md:order-2" : ""}`}>
          {coverSrc && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={coverSrc}
              alt={bundle.coverAlt}
              width={1000}
              height={750}
              className="aspect-[4/3] w-full rounded-xl border border-gaya-blush bg-gaya-cream-light object-contain p-3 sm:p-5"
            />
          )}
        </div>

        <div className={`min-w-0 ${flip ? "md:order-1" : ""}`}>
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            Look {String(index + 1).padStart(2, "0")}
          </p>
          <h3
            id={`look-${bundle.id}`}
            className="mt-3 font-cormorant text-3xl font-semibold leading-tight text-gaya-wine sm:text-4xl"
          >
            {bundle.name}
          </h3>
          {bundle.description && (
            <p className="mt-4 text-[16px] leading-relaxed">{bundle.description}</p>
          )}
          <p className="mt-5 text-sm text-gaya-text">
            <span className="font-medium uppercase tracking-[0.2em] text-gaya-wine">
              Isi look ini:
            </span>{" "}
            {bundle.items.map((i) => i.role).join(" · ")}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {bundle.items.map((item, i) => (
          <BundleItemCard key={`${item.role}-${item.product?.id ?? i}`} item={item} />
        ))}
      </div>
    </section>
  );
}

export default async function StyleYourOutfitPage() {
  const bundles = await getSiteBundles();

  const groups = new Map<string, ResolvedBundle[]>();
  for (const bundle of bundles) {
    const list = groups.get(bundle.season) ?? [];
    list.push(bundle);
    groups.set(bundle.season, list);
  }

  let lookCounter = 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "GAYA Kita — Special Collection",
    description:
      "Padu padan produk pilihan GAYA per season: dari kerudung, pakaian, sampai sepatu.",
    itemListElement: bundles.map((bundle, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${bundle.season} — ${bundle.name}`,
      description: bundle.description,
      url: `${SITE_URL}/style-your-outfit#look-${bundle.id}`,
    })),
  };

  return (
    <div className="min-h-screen bg-gaya-cream font-jost text-gaya-wine-dark">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <header className="max-w-2xl py-14 sm:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            GAYA Kita · Special Collection
          </p>
          <h1 className="mt-4 font-cormorant text-4xl font-semibold leading-[1.1] text-gaya-wine sm:text-5xl">
            Style Your Outfit
          </h1>
          <div className="mt-5 flex items-center gap-3 text-gaya-gold" aria-hidden="true">
            <span className="h-px w-10 bg-gaya-gold" />
            <GoldSparkle />
            <span className="h-px w-10 bg-gaya-gold" />
          </div>
          <p className="mt-5 text-[17px] leading-relaxed">
            GAYA sendiri tidak menjual dengan diskon — semua harga dan
            promo mengikuti marketplace masing-masing. Yang kami tawarkan
            di sini adalah <em>gayanya</em>: beberapa produk yang sudah
            kami padukan jadi satu tampilan utuh, dari kerudung sampai
            sepatu. Klik produknya untuk melihat detail dan harga terbaru
            di marketplace. Koleksi ini berganti setiap season mengikuti
            kurasi terbaru kami.
          </p>
        </header>

        {Array.from(groups.entries()).map(([season, seasonBundles]) => (
          <section key={season} aria-label={`Musim ${season}`}>
            <div className="flex items-center gap-4 pt-6">
              <h2 className="shrink-0 font-cormorant text-3xl font-semibold text-gaya-wine">
                {season}
              </h2>
              <span className="h-px flex-1 bg-gaya-blush" aria-hidden="true" />
              <span className="text-gaya-gold" aria-hidden="true">
                <GoldSparkle />
              </span>
            </div>

            <div className="divide-y divide-gaya-blush/60">
              {seasonBundles.map((bundle) => {
                const index = lookCounter++;
                return <BundleSection key={bundle.id} bundle={bundle} index={index} />;
              })}
            </div>
          </section>
        ))}

        <div className="mt-14 rounded-xl border border-gaya-gold/50 bg-gaya-cream-light p-6 text-center sm:p-8">
          <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine sm:text-3xl">
            Mau padu padan gayamu sendiri?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed">
            Mulai dari satu produk favorit di etalase, lalu lengkapi
            sisanya.
          </p>
          <Link
            href="/#products"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-gaya-wine px-8 text-sm font-medium tracking-wide text-gaya-cream-light transition hover:bg-gaya-wine-dark"
          >
            Lihat Semua Produk
          </Link>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-gaya-text">
          Sebagian tautan di halaman ini adalah tautan afiliasi. Kalau kamu
          membeli lewat tautan tersebut, GAYA mungkin mendapat komisi tanpa
          biaya tambahan untukmu.
        </p>
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
