"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { sizedImageUrl } from "@/lib/images";

type Props = {
  images: string[];
  name: string;
  marketplace: string;
  tags: string[];
};

export default function ProductGallery({ images, name, marketplace, tags }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl border border-[#E8C4C4]/60 bg-white">
        {tags.length > 0 && (
          <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-gaya-wine px-3 py-1 text-[11px] font-bold text-gaya-cream-light"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <img
          src={sizedImageUrl(activeImage, 1200)}
          alt={name}
          className="aspect-[4/5] w-full object-cover sm:aspect-square"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#3E1B28]">
          {marketplace}
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Lihat gambar ${index + 1} ${name}`}
              aria-pressed={index === activeIndex}
              className={`h-16 w-16 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-20 ${
                index === activeIndex
                  ? "border-[#6E3447]"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={sizedImageUrl(url, 300)}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
