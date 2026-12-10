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

export type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images: string[];
  badge?: string;
  marketplace: string;
  destination: Destination;
  affiliateUrl: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  color: string;
};

export const categories: Category[] = [
  {
    id: "1",
    name: "Women Dresses",
    slug: "dress",
    description: "120+ Items",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
    color: "#FFF0D9",
  },
  {
    id: "2",
    name: "Tops & T-shirts",
    slug: "tops",
    description: "150+ Items",
    image:
      "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=500",
    color: "#FBE4E0",
  },
  {
    id: "3",
    name: "Denim Wear",
    slug: "denim",
    description: "80+ Items",
    image:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=500",
    color: "#E0EFE4",
  },
  {
    id: "4",
    name: "Shoes & Footwear",
    slug: "shoes",
    description: "100+ Items",
    image:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500",
    color: "#FCE4E5",
  },
  {
    id: "5",
    name: "Bags & Accessories",
    slug: "bags",
    description: "90+ Items",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500",
    color: "#F1E4EF",
  },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Checked Overshirt",
    price: 49000,
    originalPrice: 75000,
    category: "tops",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",
    images: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600"],
    badge: "New",
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-1",
  },
  {
    id: "2",
    name: "Elegant Party Dress",
    price: 79000,
    originalPrice: 120000,
    category: "dress",
    image:
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600",
    images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600"],
    badge: "Hot",
    marketplace: "TikTok Shop",
    destination: "tiktok",
    affiliateUrl: "https://example.com/ganti-link-affiliate-2",
  },
  {
    id: "3",
    name: "Classic Cropped Blazer",
    price: 59000,
    originalPrice: 99000,
    category: "tops",
    image:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600",
    images: ["https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600"],
    badge: "New",
    marketplace: "Tokopedia",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-3",
  },
  {
    id: "4",
    name: "Floral Midi Skirt",
    price: 45000,
    originalPrice: 85000,
    category: "dress",
    image:
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600",
    images: ["https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600"],
    badge: "Sale",
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-4",
  },
  {
    id: "5",
    name: "Casual Denim Jacket",
    price: 89000,
    originalPrice: 130000,
    category: "denim",
    image:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600",
    images: ["https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600"],
    badge: "Popular",
    marketplace: "Lazada",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-5",
  },
  {
    id: "6",
    name: "Minimalist Sneakers",
    price: 115000,
    originalPrice: 150000,
    category: "shoes",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"],
    badge: "Hot",
    marketplace: "Shopee",
    destination: "shopee",
    affiliateUrl: "https://example.com/ganti-link-affiliate-6",
  },
  {
    id: "7",
    name: "Classic Brown Handbag",
    price: 99000,
    originalPrice: 145000,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
    images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600"],
    badge: "New",
    marketplace: "Tokopedia",
    destination: "lynk.id",
    affiliateUrl: "https://example.com/ganti-link-affiliate-7",
  },
  {
    id: "8",
    name: "Elegant Summer Dress",
    price: 69000,
    originalPrice: 95000,
    category: "dress",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
    images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600"],
    badge: "Sale",
    marketplace: "TikTok Shop",
    destination: "tiktok",
    affiliateUrl: "https://example.com/ganti-link-affiliate-8",
  },
];
