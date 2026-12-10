// Kurasi padu-padan statis GAYA KITA (Special Collection) — FALLBACK.
// Halaman Style Your Outfit kini membaca bundel aktif dari Google Sheet
// (dikelola lewat dashboard admin, tab Bundles); data di file ini hanya
// dipakai bila belum ada bundel aktif di Sheet.
// Setiap item merujuk produk di Google Sheet lewat id-nya (diambil dari
// getSiteProducts). Slot dengan productId null adalah placeholder —
// produknya belum ada di katalog, tampil sebagai kartu "menyusul".
// Untuk mengubah paduan: edit file ini (id produk sesuai tab Products).

export type LookItem = {
  /** Peran dalam satu gaya utuh, mis. "Kerudung", "Atasan", "Sepatu". */
  role: string;
  /** ID produk di Google Sheet, atau null untuk slot placeholder. */
  productId: string | null;
  /** Nama tampil bila slot placeholder. */
  placeholderName?: string;
};

export type Look = {
  slug: string;
  title: string;
  description: string;
  /** Bila kosong, cover diambil dari foto produk pertama yang ter-resolve. */
  cover?: string;
  coverAlt: string;
  items: LookItem[];
};

export const looks: Look[] = [
  {
    slug: "hangout-weekend",
    title: "Hangout Weekend yang Santai",
    description:
      "Paduan kasual untuk jalan santai: overshirt sebagai lapisan luar, rok midi floral yang ringan, sneakers favorit, dan tas selempang andalan. Kerudung polos melengkapi tampilannya.",
    cover:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=1000",
    coverAlt: "Overshirt kasual untuk hangout akhir pekan",
    items: [
      { role: "Kerudung", productId: null, placeholderName: "[Kerudung Polos]" },
      { role: "Atasan", productId: "1" },
      { role: "Bawahan", productId: "4" },
      { role: "Sepatu", productId: "6" },
      { role: "Tas", productId: "7" },
    ],
  },
  {
    slug: "rapi-untuk-kerja",
    title: "Rapi untuk Kerja",
    description:
      "Blazer cropped yang tegas dipadukan rok midi bermotif — rapi untuk meeting, tetap ringan untuk pulang kantor. Sneakers putih menjaga tampilannya segar, tas cokelat klasik menutup keseluruhan.",
    cover:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=1000",
    coverAlt: "Blazer rapi untuk tampilan kerja",
    items: [
      { role: "Atasan", productId: "3" },
      { role: "Bawahan", productId: "4" },
      { role: "Sepatu", productId: "6" },
      { role: "Tas", productId: "7" },
    ],
  },
  {
    slug: "elegan-acara-khusus",
    title: "Elegan untuk Acara Khusus",
    description:
      "Gamis dengan aksen brukat untuk kondangan dan pengajian — manis tanpa berlebihan. Lengkapi dengan kerudung senada dan tas klasik agar tampilannya utuh dari atas sampai bawah.",
    coverAlt: "Gamis elegan untuk acara khusus",
    items: [
      { role: "Kerudung", productId: null, placeholderName: "[Kerudung Senada]" },
      { role: "Gamis", productId: "p_mxh57t22bggp1a" },
      { role: "Tas", productId: "7" },
    ],
  },
];
