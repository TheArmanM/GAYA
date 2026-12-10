"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";

// Tombol bagikan artikel (WhatsApp, X, Facebook, salin tautan).
type Props = {
  title: string;
};

export default function ShareButtons({ title }: Props) {
  // URL dibaca dari window tanpa effect (aman untuk SSR/hydration).
  const url = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );
  const [copied, setCopied] = useState(false);

  const text = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);

  const pill =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gaya-blush bg-gaya-cream-light px-4 text-sm font-medium text-gaya-wine transition hover:border-gaya-gold";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Bagikan artikel ini">
      <span className="mr-1 text-sm font-medium uppercase tracking-[0.2em] text-gaya-text">
        Bagikan
      </span>
      <a
        href={`https://wa.me/?text=${text}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={pill}
        aria-label="Bagikan ke WhatsApp"
      >
        <MessageCircle size={16} aria-hidden="true" />
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={pill}
        aria-label="Bagikan ke X"
      >
        <span aria-hidden="true" className="font-semibold">𝕏</span>
        X
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={pill}
        aria-label="Bagikan ke Facebook"
      >
        Facebook
      </a>
      <button type="button" onClick={copyLink} className={pill} aria-label="Salin tautan artikel">
        {copied ? (
          <Check size={16} aria-hidden="true" className="text-gaya-wine" />
        ) : (
          <Link2 size={16} aria-hidden="true" />
        )}
        {copied ? "Tersalin" : "Salin Tautan"}
      </button>
    </div>
  );
}
