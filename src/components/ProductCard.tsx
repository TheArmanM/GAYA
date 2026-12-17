"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/data/products";
import { sizedImageUrl } from "@/lib/images";
import { ArrowRight, ExternalLink } from "lucide-react";
import { productPath } from "@/lib/product-slug";
import ProductModal from "./ProductModal";

type Props = {
  product: Product;
  /** Slug halaman detail /produk/<slug>; tanpa slug kartu membuka modal lama. */
  slug?: string;
};

export default function ProductCard({ product, slug }: Props) {
  const detailHref = slug ? productPath(slug) : null;
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const activeImage = images[activeIndex] ?? product.image;
  return (
    <article className="group bg-white border border-[#E8C4C4]/60 rounded-2xl overflow-hidden hover:shadow-xl transition duration-300">

      {detailHref ? (
        <Link
          href={detailHref}
          aria-label={`Lihat detail ${product.name}`}
          className="relative block w-full cursor-pointer overflow-hidden bg-[#F6EEE8] text-left"
        >
          <CardImage product={product} activeImage={activeImage} />
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-haspopup="dialog"
          aria-label={`Lihat detail ${product.name}`}
          className="relative block w-full cursor-pointer overflow-hidden bg-[#F6EEE8] text-left"
        >
          <CardImage product={product} activeImage={activeImage} />
        </button>
      )}

      {images.length > 1 && (
        <div className="flex gap-1.5 px-2.5 pt-2.5">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Lihat gambar ${index + 1} ${product.name}`}
              className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition ${
                index === activeIndex ? "border-[#6E3447]" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sizedImageUrl(url, 200)} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="p-2.5 sm:p-3">
        <h3 className="text-[13px] font-semibold leading-snug text-[#3E1B28] line-clamp-1">
          {detailHref ? (
            <Link href={detailHref} className="transition hover:text-[#6E3447]">
              {product.name}
            </Link>
          ) : (
            <span
              onClick={() => setModalOpen(true)}
              title="Lihat detail produk"
              className="cursor-pointer transition hover:text-[#6E3447]"
            >
              {product.name}
            </span>
          )}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <p className="text-[13px] font-bold text-[#6E3447]">
            Rp{product.price.toLocaleString("id-ID")}
          </p>
        </div>

        {detailHref ? (
          <Link
            href={detailHref}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#6E3447] py-2.5 text-xs font-semibold text-white transition hover:bg-[#3E1B28]"
          >
            Lihat Detail
            <ArrowRight size={15} />
          </Link>
        ) : (
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#6E3447] py-2.5 text-xs font-semibold text-white transition hover:bg-[#3E1B28]"
          >
            <ExternalLink size={15} />
            Beli Sekarang
          </a>
        )}
      </div>

      {modalOpen && (
        <ProductModal product={product} onClose={() => setModalOpen(false)} />
      )}
    </article>
  );
}

function CardImage({ product, activeImage }: { product: Product; activeImage: string }) {
  return (
    <>
      {product.tags.length > 0 && (
        <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-gaya-wine px-2.5 py-0.5 text-[10px] font-bold text-gaya-cream-light"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sizedImageUrl(activeImage, 800)}
        alt={product.name}
        className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition duration-500"
      />
      <span className="absolute bottom-3 right-3 bg-white/90 text-[#3E1B28] text-[10px] px-3 py-1 rounded-full">
        {product.marketplace}
      </span>
    </>
  );
}
