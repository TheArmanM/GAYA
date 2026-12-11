export type Destination = "shopee" | "tiktok" | "lynk.id" | "clicky";

export const DESTINATIONS: { value: Destination; label: string }[] = [
  { value: "shopee", label: "Shopee" },
  { value: "tiktok", label: "TikTok" },
  { value: "lynk.id", label: "Lynk.id" },
  { value: "clicky", label: "Clicky" },
];

export function getDestinationLabel(destination: string): string {
  return (
    DESTINATIONS.find((d) => d.value === destination)?.label ?? destination
  );
}

export function isDestination(value: unknown): value is Destination {
  return DESTINATIONS.some((d) => d.value === value);
}

export function destinationFromMarketplace(marketplace: string): Destination {
  const m = marketplace.toLowerCase();
  if (m.includes("shopee")) return "shopee";
  if (m.includes("tiktok")) return "tiktok";
  if (m.includes("clicky")) return "clicky";
  // Legacy Tokopedia/Lazada & lainnya: placeholder lynk.id, ubah
  // destinasi sebenarnya lewat dashboard admin (Google Sheet).
  return "lynk.id";
}

/** Tag produk yang bisa dipilih admin (badge di kartu & popup). */
export const PRODUCT_TAGS = ["Hot", "New", "Populer", "Sale"] as const;
export type ProductTag = (typeof PRODUCT_TAGS)[number];

export type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images: string[];
  tags: ProductTag[];
  marketplace: string;
  destination: Destination;
  affiliateUrl: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  // Legacy opsional (Firestore lama). Jumlah produk per kategori kini
  // dihitung langsung dari data produk, bukan dari field ini.
  description?: string;
  image: string;
  color: string;
};

export const categories: Category[] = [
  {
    id: "1",
    name: "Pakaian Wanita",
    slug: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
    color: "#FFF0D9",
  },
  {
    id: "2",
    name: "Pakaian Pria",
    slug: "pakaian-pria",
    image:
      "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=500",
    color: "#E3EDF7",
  },
  {
    id: "3",
    name: "Sepatu Wanita",
    slug: "sepatu-wanita",
    image:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500",
    color: "#FCE4E5",
  },
  {
    id: "4",
    name: "Sepatu Pria",
    slug: "sepatu-pria",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
    color: "#E0E7F5",
  },
  {
    id: "5",
    name: "Tas Wanita",
    slug: "tas-wanita",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500",
    color: "#F1E4EF",
  },
  {
    id: "6",
    name: "Tas Pria",
    slug: "tas-pria",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
    color: "#E8EFE6",
  },
  {
    id: "7",
    name: "Fashion Muslim",
    slug: "fashion-muslim",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500",
    color: "#E9F2E4",
  },
  {
    id: "8",
    name: "Fashion Bayi & Anak",
    slug: "fashion-bayi-anak",
    image:
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=500",
    color: "#FDEBD7",
  },
  {
    id: "9",
    name: "Aksesoris Fashion",
    slug: "aksesoris-fashion",
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500",
    color: "#F3E8EE",
  },
  {
    id: "10",
    name: "Jam Tangan",
    slug: "jam-tangan",
    image:
      "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500",
    color: "#ECE7DC",
  },
  {
    id: "11",
    name: "Perawatan & Kecantikan",
    slug: "perawatan-kecantikan",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500",
    color: "#FBE7EF",
  },
  {
    id: "12",
    name: "Ibu & Bayi",
    slug: "ibu-bayi",
    image:
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=500",
    color: "#E4F3F0",
  },
  {
    id: "13",
    name: "Olahraga & Outdoor",
    slug: "olahraga-outdoor",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500",
    color: "#DDEEE6",
  },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Checked Overshirt",
    price: 49000,
    originalPrice: 75000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",
    images: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600"],
    tags: ["New"],
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-1",
  },
  {
    id: "2",
    name: "Elegant Party Dress",
    price: 79000,
    originalPrice: 120000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600",
    images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600"],
    tags: ["Hot"],
    marketplace: "TikTok Shop",
    destination: "tiktok",
    affiliateUrl: "https://example.com/ganti-link-affiliate-2",
  },
  {
    id: "3",
    name: "Classic Cropped Blazer",
    price: 59000,
    originalPrice: 99000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600",
    images: ["https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600"],
    tags: ["New"],
    marketplace: "Tokopedia",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-3",
  },
  {
    id: "4",
    name: "Floral Midi Skirt",
    price: 45000,
    originalPrice: 85000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600",
    images: ["https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600"],
    tags: ["Sale"],
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-4",
  },
  {
    id: "5",
    name: "Casual Denim Jacket",
    price: 89000,
    originalPrice: 130000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600",
    images: ["https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600"],
    tags: ["Populer"],
    marketplace: "Lazada",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-5",
  },
  {
    id: "6",
    name: "Minimalist Sneakers",
    price: 115000,
    originalPrice: 150000,
    category: "sepatu-wanita",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"],
    tags: ["Hot"],
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-6",
  },
  {
    id: "7",
    name: "Classic Brown Handbag",
    price: 99000,
    originalPrice: 145000,
    category: "tas-wanita",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
    images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600"],
    tags: ["New"],
    marketplace: "Tokopedia",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-7",
  },
  {
    id: "8",
    name: "Elegant Summer Dress",
    price: 69000,
    originalPrice: 95000,
    category: "pakaian-wanita",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
    images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600"],
    tags: ["Sale"],
    marketplace: "TikTok Shop",
    destination: "tiktok",
    affiliateUrl: "https://example.com/ganti-link-affiliate-8",
  },
];
