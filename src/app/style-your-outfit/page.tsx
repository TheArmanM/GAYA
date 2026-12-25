import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  getSiteBundles,
  type ResolvedBundle,
  type ResolvedBundleItem,
} from "@/lib/server/sheet";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gayaaffiliatestore.vercel.app";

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

// Label slot diturunkan dari produk aslinya (kategori + nama), bukan dari
// data kurasi lama yang produknya bisa bergeser — label tidak akan salah
// menempel (tas terbaca ATASAN, kemeja terbaca SEPATU, dst).
function roleLabel(item: ResolvedBundleItem): string {
  const product = item.product;
  if (!product) return item.role;
  const text = `${product.category} ${product.name}`.toLowerCase();
  // Kata kunci dicocokkan sebagai kata utuh (\b...\b): tanpa itu "tas"
  // ikut cocok di dalam "atasan" (kemeja berlabel TAS) dan "bag" di dalam
  // "baggy". Label diambil dari kata kunci yang muncul paling awal di
  // kategori+nama, jadi kata jenis produk yang disebut duluan yang menang.
  const rules: Array<[RegExp, string]> = [
    [/\b(?:hijab|kerudung|pashmina|bergo)\b/, "Kerudung"],
    [/\b(?:tas|bag|ransel|dompet)\b/, "Tas"],
    [/\b(?:sepatu|flatshoes|heels|sneakers|sandal|mules|boots|wedges)\b/, "Sepatu"],
    [/\b(?:gamis|dress|abaya)\b/, "Dress"],
    [/\b(?:rok|celana|jeans|kulot|legging)\b/, "Bawahan"],
    [/\b(?:kacamata|jam tangan|gelang|kalung|anting|aksesoris)\b/, "Aksesoris"],
    [
      /\b(?:kemeja|blus|blouse|cardigan|atasan|kebaya|tunik|kaos|sweater|outer|blazer|overshirt)\b/,
      "Atasan",
    ],
  ];
  let best: { index: number; label: string } | null = null;
  for (const [pattern, label] of rules) {
    const match = pattern.exec(text);
    if (match && (!best || match.index < best.index)) {
      best = { index: match.index, label };
    }
  }
  return best?.label ?? item.role;
}

// Satu baris produk: seluruh baris adalah tautan afiliasi.
// Slot placeholder (produk belum ada) tidak ditampilkan ke publik.
function ProductRow({ item }: { item: ResolvedBundleItem }) {
  const { product } = item;
  if (!product) return null;

  return (
    <li>
      <a
        href={product.affiliateUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group flex items-center gap-3 rounded-2xl border border-gaya-blush/70 bg-gaya-cream-light p-2.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gaya-wine hover:shadow-md min-[421px]:gap-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={68}
          height={84}
          className="h-[72px] w-14 shrink-0 rounded-[10px] object-cover min-[421px]:h-[84px] min-[421px]:w-[68px]"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-gaya-gold">
            {roleLabel(item)}
          </span>
          <span className="mt-0.5 line-clamp-2 font-cormorant text-lg font-semibold leading-snug text-gaya-wine-dark">
            {product.name}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-bold text-gaya-wine-dark">
              Rp{product.price.toLocaleString("id-ID")}
            </span>
            <span className="text-gaya-text">di {product.marketplace}</span>
          </span>
        </span>
        <span
          aria-hidden="true"
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-gaya-wine text-gaya-cream-light transition duration-200 group-hover:scale-110"
        >
          <ArrowUpRight size={18} />
        </span>
      </a>
    </li>
  );
}

function LookSection({
  bundle,
  index,
}: {
  bundle: ResolvedBundle;
  index: number;
}) {
  const firstProduct = bundle.items.find((i) => i.product)?.product ?? null;
  const coverSrc = bundle.cover || firstProduct?.image || "";
  const flip = index % 2 === 1;

  const priced = bundle.items.filter((i) => i.product);
  const total = priced.reduce((sum, i) => sum + (i.product?.price ?? 0), 0);

  return (
    <article
      id={`look-${bundle.id}`}
      className="scroll-mt-28 border-t border-gaya-blush/70 py-10 min-[820px]:py-16"
    >
      <div
        className={`@container grid gap-[clamp(28px,5vw,72px)] min-[820px]:items-start ${
          flip ? "min-[820px]:grid-cols-[6fr_5fr]" : "min-[820px]:grid-cols-[5fr_6fr]"
        }`}
      >
        <figure className={`relative min-w-0 ${flip ? "min-[820px]:order-2" : ""}`}>
          <div className="relative min-[820px]:sticky min-[820px]:top-24">
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-[28px] border border-gaya-blush/70 sm:-inset-3"
            />
            {coverSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={coverSrc}
                alt={bundle.coverAlt}
                width={1000}
                height={1250}
                className="relative aspect-[4/3] w-full rounded-[20px] object-cover shadow-[0_24px_50px_-24px_rgba(62,27,40,0.45)] min-[820px]:aspect-[4/5]"
              />
            ) : (
              <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-[20px] bg-gradient-to-br from-gaya-blush/60 via-gaya-cream-light to-gaya-gold-light/40 px-6 text-center shadow-[0_24px_50px_-24px_rgba(62,27,40,0.45)] min-[820px]:aspect-[4/5]">
                <span className="text-gaya-gold">
                  <GoldSparkle className="h-8 w-8" />
                </span>
                <p className="font-cormorant text-2xl font-semibold text-gaya-wine">
                  {bundle.name}
                </p>
                <p className="max-w-[30ch] text-sm leading-relaxed text-gaya-text">
                  Foto look ini menyusul — padu padannya sudah bisa kamu
                  lihat di daftar produk.
                </p>
              </div>
            )}
            <span className="absolute left-4 top-4 rounded-full bg-gaya-wine/90 px-3 py-1 text-xs font-bold text-gaya-cream-light shadow">
              Look {index + 1}
            </span>
          </div>
        </figure>

        <div className={`min-w-0 ${flip ? "min-[820px]:order-1" : ""}`}>
          <h3 className="font-cormorant text-[clamp(30px,4vw,44px)] font-semibold leading-tight text-gaya-wine">
            {bundle.name}
          </h3>
          {bundle.description && (
            <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-gaya-wine-dark">
              {bundle.description}
            </p>
          )}

          <ul className="mt-7 max-h-[min(430px,62vh)] space-y-2.5 overflow-y-auto pr-1.5 [scrollbar-color:#E8C4C4_transparent] [scrollbar-width:thin] min-[820px]:max-h-[max(180px,calc(((100cqw-clamp(28px,5vw,72px))*5/11*1.25)-264px))]">
            {bundle.items.map((item, i) => (
              <ProductRow key={`${item.role}-${item.product?.id ?? i}`} item={item} />
            ))}
          </ul>

          {priced.length > 0 && (
            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-gaya-blush/70 bg-gaya-cream-light px-4 py-3.5">
              <p className="text-sm text-gaya-text">
                Estimasi total {priced.length} produk, harga mengikuti marketplace
              </p>
              <p className="font-cormorant text-2xl font-semibold text-gaya-wine">
                Rp{total.toLocaleString("id-ID")}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function StyleYourOutfitPage() {
  // Sembunyikan slot placeholder dan look yang seluruhnya placeholder
  // sampai produk aslinya ada; look nyata tetap tampil apa adanya.
  const bundles = (await getSiteBundles())
    .map((bundle) => ({
      ...bundle,
      items: bundle.items.filter((item) => item.product),
    }))
    .filter((bundle) => bundle.items.length > 0);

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
        <header className="relative mt-6 overflow-hidden rounded-[28px] border border-gaya-blush/70 bg-gradient-to-br from-gaya-cream-light via-gaya-cream to-gaya-blush/40 px-6 py-12 shadow-[0_24px_50px_-32px_rgba(62,27,40,0.45)] sm:px-10 min-[820px]:py-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 text-gaya-blush/50"
          >
            <GoldSparkle className="h-44 w-44" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 right-24 text-gaya-gold-light/40"
          >
            <GoldSparkle className="h-28 w-28" />
          </span>
          <p className="relative text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            GAYA Kita · Special Collection
          </p>
          <h1 className="relative mt-4 font-cormorant text-[clamp(44px,8vw,76px)] font-semibold leading-[1.05] text-gaya-wine">
            Style Your Outfit
          </h1>
          <div className="relative mt-5 flex items-center gap-3 text-gaya-gold" aria-hidden="true">
            <span className="h-px w-10 bg-gaya-gold" />
            <GoldSparkle />
            <span className="h-px w-10 bg-gaya-gold" />
          </div>
          <p className="relative mt-5 max-w-[60ch] text-[17px] leading-relaxed">
            GAYA sendiri tidak menjual dengan diskon — semua harga dan
            promo mengikuti marketplace masing-masing. Yang kami tawarkan
            di sini adalah <em>gayanya</em>: beberapa produk yang sudah
            kami padukan jadi satu tampilan utuh, dari kerudung sampai
            sepatu. Klik produknya untuk melihat detail dan harga terbaru
            di marketplace. Koleksi ini berganti setiap season mengikuti
            kurasi terbaru kami.
          </p>

          {bundles.length > 0 && (
            <nav aria-label="Daftar look" className="relative mt-8 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[820px]:flex-wrap min-[820px]:overflow-visible">
              {bundles.map((bundle, i) => (
                <a
                  key={bundle.id}
                  href={`#look-${bundle.id}`}
                  className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border border-gaya-blush bg-gaya-cream-light/90 px-4 shadow-sm text-sm font-medium text-gaya-wine transition duration-200 hover:border-gaya-wine hover:bg-gaya-wine hover:text-gaya-cream-light"
                >
                  Look {i + 1}: {bundle.name}
                </a>
              ))}
            </nav>
          )}
        </header>

        {Array.from(groups.entries()).map(([season, seasonBundles]) => (
          <section key={season} aria-label={`Musim ${season}`}>
            <div className="flex items-center gap-4 pt-4">
              <h2 className="shrink-0 font-cormorant text-3xl font-semibold text-gaya-wine">
                {season}
              </h2>
              <span className="h-px flex-1 bg-gaya-blush" aria-hidden="true" />
              <span className="text-gaya-gold" aria-hidden="true">
                <GoldSparkle />
              </span>
            </div>

            <div>
              {seasonBundles.map((bundle) => {
                const index = lookCounter++;
                return <LookSection key={bundle.id} bundle={bundle} index={index} />;
              })}
            </div>
          </section>
        ))}

        <div className="mt-14 rounded-3xl border border-gaya-blush bg-gaya-cream-light p-8 text-center sm:p-14">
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

        <p className="mx-auto mt-8 max-w-[62ch] text-center text-sm leading-relaxed text-gaya-text">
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
