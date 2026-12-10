"use client";

import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { categories, type Product } from "@/data/products";
import { sizedImageUrl } from "@/lib/images";

type Props = {
  product: Product;
  onClose: () => void;
};

export default function ProductModal({ product, onClose }: Props) {
  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? product.image;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;
  const categoryName =
    categories.find((c) => c.slug === product.category)?.name ?? product.category;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative grid w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#3E1B28] shadow transition hover:bg-white hover:text-[#6E3447]"
        >
          <X size={18} />
        </button>

        <div className="bg-[#F6EEE8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sizedImageUrl(activeImage, 1000)}
            alt={product.name}
            className="aspect-[4/5] w-full object-cover md:aspect-auto md:h-full"
          />
          {images.length > 1 && (
            <div className="flex gap-2 p-3">
              {images.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Lihat gambar ${index + 1} ${product.name}`}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    index === activeIndex
                      ? "border-[#6E3447]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sizedImageUrl(url, 200)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {product.badge && (
              <span className="rounded-full bg-[#6E3447] px-3 py-1 text-[10px] font-bold text-white">
                {product.badge}
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-[#E8C4C4]/40 px-3 py-1 text-[10px] font-bold text-[#6E3447]">
                Hemat {discount}%
              </span>
            )}
            <span className="rounded-full bg-[#F6EEE8] px-3 py-1 text-[10px] font-semibold text-[#8A5A68]">
              {product.marketplace}
            </span>
          </div>

          <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#3E1B28] sm:text-3xl">
            {product.name}
          </h2>

          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-[#8A5A68]">
            {categoryName}
          </p>

          <div className="mt-5 flex flex-wrap items-baseline gap-2">
            <p className="text-2xl font-bold text-[#6E3447]">
              Rp{product.price.toLocaleString("id-ID")}
            </p>
            {product.originalPrice && (
              <p className="text-sm text-[#8A5A68] line-through">
                Rp{product.originalPrice.toLocaleString("id-ID")}
              </p>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#8A5A68]">
            {product.name} — pilihan {categoryName.toLowerCase()} dari{" "}
            {product.marketplace} yang dikurasi GAYA. Klik tombol beli
            untuk melihat harga final, stok, pilihan ukuran/warna, dan
            ulasan pembeli langsung di marketplace.
          </p>

          <div className="mt-auto pt-8">
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6E3447] py-4 text-sm font-semibold text-white transition hover:bg-[#3E1B28]"
            >
              <ExternalLink size={17} />
              Beli Sekarang di {product.marketplace}
            </a>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#8A5A68]">
              Harga &amp; ketersediaan ditentukan marketplace. GAYA bisa
              menerima komisi dari pembelian melalui tautan ini.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
