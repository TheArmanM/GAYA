"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { sizedImageUrl } from "@/lib/images";
import { ExternalLink } from "lucide-react";
import ProductModal from "./ProductModal";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const activeImage = images[activeIndex] ?? product.image;
  return (
    <article className="group bg-white border border-[#E8C4C4]/60 rounded-2xl overflow-hidden hover:shadow-xl transition duration-300">

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        aria-haspopup="dialog"
        aria-label={`Lihat detail ${product.name}`}
        className="relative block w-full cursor-pointer overflow-hidden bg-[#F6EEE8] text-left"
      >
        {product.badge && (
          <span className="absolute top-3 left-3 z-10 bg-[#6E3447] text-white text-[10px] font-bold px-3 py-1 rounded-full">
            {product.badge}
          </span>
        )}

        <img
          src={sizedImageUrl(activeImage, 800)}
          alt={product.name}
          className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition duration-500"
        />

        <span className="absolute bottom-3 right-3 bg-white/90 text-[#3E1B28] text-[10px] px-3 py-1 rounded-full">
          {product.marketplace}
        </span>
      </button>

      {images.length > 1 && (
        <div className="flex gap-2 px-3 pt-3">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Lihat gambar ${index + 1} ${product.name}`}
              className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition ${
                index === activeIndex ? "border-[#6E3447]" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sizedImageUrl(url, 200)} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="p-3 sm:p-4">
        <h3
          onClick={() => setModalOpen(true)}
          title="Lihat detail produk"
          className="cursor-pointer font-semibold text-sm text-[#3E1B28] line-clamp-1 transition hover:text-[#6E3447]"
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <p className="text-[#6E3447] font-bold text-sm">
            Rp{product.price.toLocaleString("id-ID")}
          </p>

          {product.originalPrice && (
            <p className="text-[#8A5A68] text-xs line-through">
              Rp{product.originalPrice.toLocaleString("id-ID")}
            </p>
          )}
        </div>

        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 w-full bg-[#6E3447] hover:bg-[#3E1B28] text-white text-xs sm:text-sm font-semibold py-3 rounded-xl transition"
        >
          <ExternalLink size={15} />
          Beli Sekarang
        </a>
      </div>

      {modalOpen && (
        <ProductModal product={product} onClose={() => setModalOpen(false)} />
      )}
    </article>
  );
}
