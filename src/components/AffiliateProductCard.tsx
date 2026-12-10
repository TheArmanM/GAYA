/* eslint-disable @next/next/no-img-element */
import { ExternalLink } from "lucide-react";

// Kartu produk afiliasi yang dipakai ulang di dalam artikel blog.
// Semua tautan keluar memakai target _blank + rel sponsored nofollow.
type Props = {
  name: string;
  price: string;
  image: string;
  imageAlt?: string;
  url: string;
};

export default function AffiliateProductCard({
  name,
  price,
  image,
  imageAlt,
  url,
}: Props) {
  return (
    <aside className="my-8 flex flex-col gap-4 rounded-xl border border-gaya-blush bg-gaya-cream-light p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <img
        src={image}
        alt={imageAlt ?? name}
        loading="lazy"
        width={96}
        height={96}
        className="h-24 w-24 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-gaya-gold">
          Rekomendasi GAYA
        </p>
        <h3 className="mt-1 font-cormorant text-xl font-semibold leading-snug text-gaya-wine">
          {name}
        </h3>
        <p className="mt-1 text-base font-medium text-gaya-wine-dark">{price}</p>
      </div>
      <a
        href={url}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gaya-wine px-6 text-sm font-medium tracking-wide text-gaya-cream-light transition hover:bg-gaya-wine-dark"
      >
        <ExternalLink size={16} aria-hidden="true" />
        Lihat Produk
      </a>
    </aside>
  );
}
