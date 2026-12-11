import { collection, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import {
  categories as fallbackCategories,
  destinationFromMarketplace,
  PRODUCT_TAGS,
  products as fallbackProducts,
  type Category,
  type Product,
  type ProductTag,
} from "@/data/products";

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseTags(value: unknown): ProductTag[] {
  let raw: string[] = [];
  if (Array.isArray(value)) {
    raw = value.map((v) => String(v).trim()).filter(Boolean);
  } else if (typeof value === "string" && value.trim()) {
    const t = value.trim();
    if (t.startsWith("[")) {
      try {
        const parsed = JSON.parse(t) as unknown;
        if (Array.isArray(parsed)) {
          raw = parsed.map((v) => String(v).trim()).filter(Boolean);
        }
      } catch {
        raw = [];
      }
    } else {
      raw = t.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  const valid = raw
    .map((tag) => (tag === "Popular" ? "Populer" : tag))
    .filter((t): t is ProductTag => (PRODUCT_TAGS as readonly string[]).includes(t));
  return [...new Set(valid)];
}

function sortById<T extends { id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const na = Number(a.id);
    const nb = Number(b.id);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Ambil produk dari Firestore collection `products`.
 * Jika Firebase belum dikonfigurasi, collection kosong, atau query
 * gagal, kembalikan data statis di src/data/products.ts sebagai fallback.
 */
export async function fetchProducts(): Promise<Product[]> {
  if (!isFirebaseConfigured || !db) return fallbackProducts;
  try {
    const snapshot = await getDocs(collection(db, "products"));
    if (snapshot.empty) return fallbackProducts;

    const items: Product[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: String(data.name ?? ""),
        price: toNumber(data.price),
        originalPrice:
          data.originalPrice == null ? undefined : toNumber(data.originalPrice),
        category: String(data.category ?? ""),
        image: String(data.image ?? ""),
        images: Array.isArray(data.images)
          ? data.images.map((u) => String(u)).filter(Boolean)
          : data.image
            ? [String(data.image)]
            : [],
        tags: parseTags(data.badge),
        marketplace: String(data.marketplace ?? ""),
        destination: destinationFromMarketplace(
          String(data.marketplace ?? data.destination ?? ""),
        ),
        affiliateUrl: String(data.affiliateUrl ?? "#"),
      };
    });

    const valid = items.filter((item) => item.name && item.image);
    return valid.length ? sortById(valid) : fallbackProducts;
  } catch {
    return fallbackProducts;
  }
}

/**
 * Ambil kategori dari Firestore collection `categories`,
 * dengan fallback ke data statis bila kosong/gagal/belum dikonfigurasi.
 */
export async function fetchCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured || !db) return fallbackCategories;
  try {
    const snapshot = await getDocs(collection(db, "categories"));
    if (snapshot.empty) return fallbackCategories;

    const items: Category[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: String(data.name ?? ""),
        slug: String(data.slug ?? ""),
        description: String(data.description ?? ""),
        image: String(data.image ?? ""),
        color: String(data.color ?? "#FFF0D9"),
      };
    });

    const valid = items.filter((item) => item.name && item.slug);
    return valid.length ? sortById(valid) : fallbackCategories;
  } catch {
    return fallbackCategories;
  }
}
