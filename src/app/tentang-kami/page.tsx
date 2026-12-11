import type { Metadata } from "next";
import Link from "next/link";
import { Feather, Heart, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/BrandLogo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal GAYA — etalase kurasi make up dan pakaian yang simpel dan anggun untuk perempuan Indonesia. Gayamu, ceritamu.",
  openGraph: {
    title: "Tentang Kami | GAYA",
    description:
      "Mengenal GAYA — etalase kurasi make up dan pakaian yang simpel dan anggun untuk perempuan Indonesia.",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/logo/gaya-logo-utama.png",
        width: 1200,
        height: 840,
        alt: "Logo GAYA — Style & Beauty",
      },
    ],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "GAYA",
  slogan: "Gayamu, ceritamu.",
  description:
    "Etalase kurasi make up dan pakaian yang simpel dan anggun untuk perempuan Indonesia.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo/gaya-logo-utama.png`,
  sameAs: [
    "https://www.instagram.com/[username]",
    "https://www.tiktok.com/@1minute_knowleding",
  ],
};

function GoldSparkle({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
        fill="currentColor"
      />
    </svg>
  );
}

const values = [
  {
    icon: Feather,
    title: "Simpel",
    text: "Kami memilih yang benar-benar kamu perlukan — tanpa menumpuk pilihan yang membuat bingung.",
  },
  {
    icon: Sparkles,
    title: "Anggun",
    text: "Elegan tidak harus ramai. Detail kecil yang rapi selalu lebih berkesan.",
  },
  {
    icon: Heart,
    title: "Untuk Semua",
    text: "Dari yang baru belajar berdandan sampai ibu-ibu yang ingin tampil segar setiap hari.",
  },
];

const forGenZ = [
  "Rekomendasi make up natural untuk kuliah, kerja, dan hangout.",
  "Outfit simpel yang mudah dipadukan dengan isi lemari yang ada.",
  "Tips gaya yang praktis, tanpa harus belanja berlebihan.",
];

const forMoms = [
  "Pakaian nyaman dan sopan untuk aktivitas sehari-hari.",
  "Make up praktis yang segar untuk acara keluarga.",
  "Pilihan yang rapi tanpa terasa ribet.",
];

const curationPoints = [
  "Kenyamanan dan kualitas bahan untuk pemakaian sehari-hari.",
  "Ulasan pembeli asli di marketplace sebagai pertimbangan.",
  "Harga yang wajar untuk kualitas yang ditawarkan.",
  "Foto dan deskripsi produk yang sesuai dengan aslinya.",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gaya-cream font-jost text-gaya-wine-dark">
      <Navbar />

      <main>
        {/* 1. Hero */}
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
                Tentang GAYA
              </p>
              <h1 className="mt-4 font-cormorant text-5xl font-semibold leading-[1.05] text-gaya-wine sm:text-6xl">
                Gayamu,
                <br />
                ceritamu.
              </h1>
              <div className="mt-5 flex items-center gap-3 text-gaya-gold" aria-hidden="true">
                <span className="h-px w-10 bg-gaya-gold" />
                <GoldSparkle />
                <span className="h-px w-10 bg-gaya-gold" />
              </div>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed">
                GAYA adalah etalase kurasi make up dan pakaian untuk
                perempuan Indonesia — dipilih dengan pelan, ditampilkan
                dengan jujur, dan dibuat untuk menemani harimu.
              </p>
            </div>

            <div className="mx-auto w-full max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80"
                alt="Koleksi pakaian warna netral yang digantung rapi"
                width={900}
                height={1200}
                className="aspect-[3/4] w-full rounded-b-xl rounded-t-[999px] border border-gaya-blush object-cover"
              />
              <p className="mt-3 text-center text-xs uppercase tracking-[0.25em] text-gaya-text">
                [Foto brand / model]
              </p>
            </div>
          </div>

          <div className="mt-14 flex justify-center">
            <BrandLogo variant="utama" className="h-auto w-60 sm:w-72" />
          </div>
        </section>

        {/* 2. Cerita GAYA */}
        <section className="border-y border-gaya-blush/70 bg-gaya-cream-light">
          <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
            <h2 className="text-center font-cormorant text-3xl font-semibold text-gaya-wine sm:text-4xl">
              Cerita GAYA
            </h2>
            <div className="mt-8 space-y-5 text-[17px] leading-relaxed">
              <p>
                Semuanya bermula dari masa kecil saya. Saya suka bermain boneka, dan bukan
                sekadar memainkannya: saya membuatkan baju untuk mereka dari kain perca dan
                kain bekas yang sudah tidak terpakai. Di sela-sela itu, buku gambar saya
                penuh dengan sketsa baju. Setiap kali selesai menggambar, saya selalu
                membayangkan seperti apa rasanya kalau desain itu menjadi baju sungguhan.
              </p>
              <p>
                Rasa suka itu tidak pernah benar-benar hilang. Dari situlah mimpi saya
                tumbuh: suatu hari punya brand baju sendiri. GAYA adalah langkah
                pertamanya. Make up hadir sebagai pelengkap, karena gaya yang utuh tidak
                hanya soal pakaian, tetapi juga bagaimana kamu merasa percaya diri saat
                memakainya.
              </p>
              <p>
                GAYA dibuat untuk Gen Z, dari yang masih remaja sampai yang sudah berumah
                tangga. Kami mengenal kebingungannya: ingin membeli baju, tetapi di Shopee
                dan toko online lainnya pilihannya terlalu banyak. Berjam-jam menggulir
                layar, akhirnya tidak jadi beli apa-apa.
              </p>
              <p>
                Karena itu GAYA hadir sebagai etalase produk pilihan, lengkap dengan
                rekomendasi outfit yang memadukan beberapa produk menjadi satu tampilan
                utuh: siap dipakai untuk OOTD, tampil keren, dan enak difoto. Kamu tidak
                perlu lagi memikirkan cara memadukannya sendiri. Satu hal kecil yang kami
                jaga di setiap pilihan: kepercayaanmu. Kami hanya merekomendasikan produk
                yang menurut kami layak dipertimbangkan.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Nilai kami */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-center text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            Nilai Kami
          </p>
          <h2 className="mt-3 text-center font-cormorant text-3xl font-semibold text-gaya-wine sm:text-4xl">
            Tiga hal yang kami pegang
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <article
                  key={value.title}
                  className="rounded-xl border border-gaya-blush/70 bg-gaya-cream-light p-6 sm:p-7"
                >
                  <Icon
                    size={26}
                    strokeWidth={1.4}
                    className="text-gaya-gold"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-cormorant text-2xl font-semibold text-gaya-wine">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{value.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Untuk siapa GAYA */}
        <section className="border-y border-gaya-blush/70 bg-gaya-cream-light">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <p className="text-center text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
              Untuk Siapa GAYA
            </p>
            <h2 className="mt-3 text-center font-cormorant text-3xl font-semibold text-gaya-wine sm:text-4xl">
              Dibuat untuk kamu, di setiap fase harimu
            </h2>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <article className="rounded-xl border border-gaya-blush/70 bg-gaya-cream p-6 sm:p-8">
                <h3 className="font-cormorant text-2xl font-semibold text-gaya-wine">
                  Untuk Gen Z
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed marker:text-gaya-rose">
                  {forGenZ.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>

              <article className="rounded-xl border border-gaya-blush/70 bg-gaya-cream p-6 sm:p-8">
                <h3 className="font-cormorant text-2xl font-semibold text-gaya-wine">
                  Untuk Ibu-ibu
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed marker:text-gaya-rose">
                  {forMoms.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* 5. Kurasi & transparansi afiliasi */}
        <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-center text-xs font-medium uppercase tracking-[0.35em] text-gaya-text">
            Cara Kami Memilih
          </p>
          <h2 className="mt-3 text-center font-cormorant text-3xl font-semibold text-gaya-wine sm:text-4xl">
            Dikurasi dengan pelan, ditautkan dengan jujur
          </h2>

          <p className="mt-8 text-[17px] leading-relaxed">
            Setiap produk di etalase GAYA melewati pertimbangan sederhana
            sebelum akhirnya tampil di sini:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[16px] leading-relaxed marker:text-gaya-gold">
            {curationPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <div className="mt-8 rounded-xl border border-gaya-gold/50 bg-gaya-cream-light p-5 sm:p-6">
            <h3 className="font-cormorant text-xl font-semibold text-gaya-wine">
              Transparansi afiliasi
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed">
              Sebagian tautan di GAYA adalah tautan afiliasi. Kalau kamu
              membeli lewat tautan tersebut, GAYA mungkin mendapat komisi
              dari marketplace — tanpa biaya tambahan apa pun untukmu.
              Harga dan ketersediaan tetap ditentukan oleh marketplace
              tujuan.
            </p>
          </div>
        </section>

        {/* 6. Visi ke depan */}
        <section className="bg-gaya-wine text-gaya-cream-light">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-20">
            <div className="flex justify-center">
              <BrandLogo
                variant="terbalik"
                className="h-auto w-44 rounded-xl sm:w-52"
                alt="GAYA — Style & Beauty"
              />
            </div>
            <h2 className="mt-8 font-cormorant text-3xl font-semibold sm:text-4xl">
              Langkah berikutnya
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-gaya-cream">
              Ke depan, GAYA akan meluncurkan koleksi fashion dan kosmetik
              sendiri — dimulai pelan-pelan, dari hal-hal yang benar-benar
              kami pakai dan percayai. [Detail peluncuran menyusul di sini.]
            </p>
            <GoldSparkle className="mx-auto mt-8 h-5 w-5 text-gaya-gold-light" />
          </div>
        </section>

        {/* 7. Ajakan bertindak */}
        <section className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-20">
          <h2 className="font-cormorant text-3xl font-semibold text-gaya-wine sm:text-4xl">
            Mulai dari etalase kami
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed">
            Lihat pilihan make up dan pakaian yang sedang kami kurasi hari
            ini — semoga ada yang terasa seperti untukmu.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#products"
              className="inline-flex min-h-[44px] items-center rounded-full bg-gaya-wine px-8 text-sm font-medium tracking-wide text-gaya-cream-light transition hover:bg-gaya-wine-dark"
            >
              Lihat Etalase
            </Link>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-full border border-gaya-blush bg-gaya-cream-light px-6 text-sm font-medium text-gaya-wine transition hover:border-gaya-gold"
              aria-label="Instagram GAYA (placeholder)"
            >
              Instagram [@instagram]
            </a>
            <a
              href="https://www.tiktok.com/@1minute_knowleding"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-full border border-gaya-blush bg-gaya-cream-light px-6 text-sm font-medium text-gaya-wine transition hover:border-gaya-gold"
              aria-label="TikTok GAYA: @1minute_knowleding"
            >
              TikTok @1minute_knowleding
            </a>
          </div>
        </section>
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
    </div>
  );
}
