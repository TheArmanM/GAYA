import {
  categories,
  destinationFromMarketplace,
  getDestinationLabel,
  isDestination,
  PRODUCT_TAGS,
  products as fallbackProducts,
  type Destination,
  type Product,
  type ProductTag,
} from "@/data/products";
import { looks as fallbackLooks } from "@/data/looks";

// FILE SERVER-ONLY: hanya boleh diimpor dari Route Handler / Server
// Component. Berisi token Google Sheet — jangan pernah impor dari
// Client Component ("use client").

const SHEET_URL = process.env.GOOGLE_SHEET_WEBAPP_URL;
const SHEET_TOKEN = process.env.GOOGLE_SHEET_TOKEN;

export const isSheetConfigured = Boolean(SHEET_URL && SHEET_TOKEN);

export type ProductInput = {
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images: string[];
  tags: ProductTag[];
  destination: Destination;
  affiliateUrl: string;
};

type RawRow = Record<string, unknown>;

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseImagesCell(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((u) => String(u).trim()).filter(Boolean);
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) return parsed.map((u) => String(u).trim()).filter(Boolean);
    } catch {
      return [];
    }
  }
  return [];
}

function parseTagsCell(value: unknown): ProductTag[] {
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

export function normalizeSheetProduct(row: RawRow): Product {
  const destination = isDestination(row.destination)
    ? row.destination
    : destinationFromMarketplace(String(row.marketplace ?? row.destination ?? ""));
  const originalPrice =
    row.originalPrice == null || row.originalPrice === ""
      ? undefined
      : toNumber(row.originalPrice);
  const parsedImages = parseImagesCell(row.images);
  // Kompatibilitas dengan Apps Script lama (v2, belum ada kolom images):
  // multi-gambar disimpan di kolom image dipisah baris baru.
  const image = String(row.image ?? parsedImages[0] ?? "");
  const images = parsedImages.length
    ? parsedImages
    : image
      .split(/[\n|]+/)
      .map((u) => u.trim())
      .filter(Boolean);
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    price: toNumber(row.price),
    originalPrice: originalPrice || undefined,
    category: String(row.category ?? ""),
    image: images[0] ?? image,
    images: images.length ? images : image ? [image] : [],
    tags: parseTagsCell(row.badge),
    marketplace: getDestinationLabel(destination),
    destination,
    affiliateUrl: String(row.affiliateUrl ?? "#"),
  };
}

export function parseProductInput(body: unknown): ProductInput {
  if (!body || typeof body !== "object") throw new Error("Body JSON tidak valid.");
  const b = body as Record<string, unknown>;

  const name = String(b.name ?? "").trim();
  const image = String(b.image ?? "").trim();
  const images = Array.isArray(b.images)
    ? b.images.map((u) => String(u).trim()).filter(Boolean)
    : image
      ? [image]
      : [];
  const affiliateUrl = String(b.affiliateUrl ?? "").trim();
  const price = toNumber(b.price);
  const originalPriceRaw = b.originalPrice;
  const originalPrice =
    originalPriceRaw == null || originalPriceRaw === ""
      ? undefined
      : toNumber(originalPriceRaw);

  if (!name) throw new Error("Nama produk wajib diisi.");
  if (images.length === 0) throw new Error("Gambar wajib diupload (form dashboard: 3-4 gambar).");
  if (images.length > 4) throw new Error("Gambar maksimal 4.");
  if (!affiliateUrl) throw new Error("Link affiliate wajib diisi.");
  if (!isDestination(b.destination)) {
    throw new Error("Destinasi harus Shopee, TikTok, Lynk.id, atau Clicky.");
  }
  if (price < 0) throw new Error("Harga tidak valid.");
  if (originalPrice !== undefined && originalPrice < 0) {
    throw new Error("Harga coret tidak valid.");
  }

  return {
    name,
    price,
    originalPrice,
    category: String(b.category ?? "").trim(),
    image: images[0],
    images,
    tags: parseTagsCell(b.tags ?? b.badge),
    destination: b.destination,
    affiliateUrl,
  };
}

async function sheetAction(
  action: string,
  params: Record<string, string> = {},
  options: { revalidate?: number } = {},
): Promise<Record<string, unknown>> {
  if (!isSheetConfigured) {
    throw new Error(
      "Google Sheet belum dikonfigurasi. Isi GOOGLE_SHEET_WEBAPP_URL dan GOOGLE_SHEET_TOKEN di env server.",
    );
  }

  const qs = new URLSearchParams({ action, token: SHEET_TOKEN!, ...params });
  const res = await fetch(`${SHEET_URL}?${qs.toString()}`, {
    cache: options.revalidate ? undefined : "no-store",
    next: options.revalidate ? { revalidate: options.revalidate } : undefined,
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !data?.ok) {
    throw new Error(String(data?.error ?? `Google Sheet error HTTP ${res.status}`));
  }
  return data;
}

function inputToParams(input: ProductInput): Record<string, string> {
  return {
    name: input.name,
    price: String(input.price),
    originalPrice: input.originalPrice == null ? "" : String(input.originalPrice),
    category: input.category,
    // Script baru membaca kolom images; script lama (v2) hanya menyimpan
    // kolom image — kirim gabungan baris-baru agar multi-gambar tidak hilang.
    image: input.images.join("\n"),
    images: JSON.stringify(input.images),
    badge: JSON.stringify(input.tags ?? []),
    destination: input.destination,
    affiliateUrl: input.affiliateUrl,
  };
}

export async function sheetListProducts(options: { revalidate?: number } = {}): Promise<Product[]> {
  const data = await sheetAction("products", {}, options);
  const rows = (data.products as RawRow[] | undefined) ?? [];
  return rows.map(normalizeSheetProduct).filter((p) => p.id && p.name && p.image);
}

export async function sheetCreateProduct(input: ProductInput): Promise<Product> {
  // ID dibuat di server dan dikirim ke Apps Script, supaya create tidak
  // bergantung pada pembuatan ID di sisi Apps Script.
  const id = `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const data = await sheetAction("create", { id, ...inputToParams(input) });
  return normalizeSheetProduct((data.product as RawRow) ?? { id });
}

export async function sheetUpdateProduct(id: string, input: ProductInput): Promise<Product> {
  const data = await sheetAction("update", { id, ...inputToParams(input) });
  return normalizeSheetProduct((data.product as RawRow) ?? {});
}

export async function sheetDeleteProduct(id: string): Promise<void> {
  await sheetAction("delete", { id });
}

export type VisitorsSummary = {
  today: number;
  totalLast7Days: number;
  days: { date: string; count: number }[];
};

export async function sheetVisitorsSummary(): Promise<VisitorsSummary> {
  const data = await sheetAction("visitors");
  const visitors = (data.visitors as VisitorsSummary | undefined) ?? {
    today: 0,
    totalLast7Days: 0,
    days: [],
  };
  return {
    today: toNumber(visitors.today),
    totalLast7Days: toNumber(visitors.totalLast7Days),
    days: (visitors.days ?? []).map((d) => ({
      date: String(d.date),
      count: toNumber(d.count),
    })),
  };
}

export async function sheetTrackVisitor(visitorId: string, path: string): Promise<void> {
  await sheetAction("track", { visitorId, path });
}

/**
 * Upload gambar produk ke Google Drive lewat Apps Script (doPost).
 * Mengembalikan URL publik lh3.googleusercontent.com/d/<fileId>.
 */
export async function sheetUploadImage(input: {
  name: string;
  mimeType: string;
  dataBase64: string;
}): Promise<{ url: string; fileId: string }> {
  if (!isSheetConfigured) {
    throw new Error(
      "Google Sheet belum dikonfigurasi. Isi GOOGLE_SHEET_WEBAPP_URL dan GOOGLE_SHEET_TOKEN di env server.",
    );
  }

  const res = await fetch(SHEET_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "upload",
      token: SHEET_TOKEN,
      name: input.name,
      mimeType: input.mimeType,
      dataBase64: input.dataBase64,
    }),
    cache: "no-store",
    redirect: "follow",
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !data?.ok) {
    throw new Error(
      String(
        data?.error ??
          "Apps Script belum mendukung upload gambar (respons bukan JSON). Deploy ulang apps-script/Code.gs terbaru, lalu coba lagi.",
      ),
    );
  }
  const url = String(data.url ?? "");
  if (!url) throw new Error("Upload Drive tidak mengembalikan URL gambar.");
  return { url, fileId: String(data.fileId ?? "") };
}

// ------------------------------------------------------------------ bundles

export type Bundle = {
  id: string;
  name: string;
  season: string;
  description: string;
  cover: string;
  active: boolean;
  sortOrder: number;
  items: string[];
  createdAt: string;
};

export type BundleInput = {
  name: string;
  season: string;
  description: string;
  cover: string;
  active: boolean;
  sortOrder: number;
  items: string[];
};

export type ResolvedBundleItem = {
  role: string;
  product: Product | null;
  placeholderName?: string;
};

export type ResolvedBundle = {
  id: string;
  name: string;
  season: string;
  description: string;
  cover: string;
  coverAlt: string;
  items: ResolvedBundleItem[];
};

function parseItemsCell(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      return [];
    }
  }
  return [];
}

export function normalizeSheetBundle(row: RawRow): Bundle {
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    season: String(row.season ?? ""),
    description: String(row.description ?? ""),
    cover: String(row.cover ?? ""),
    active: row.active === true || String(row.active ?? "") === "true",
    sortOrder: toNumber(row.sortOrder),
    items: parseItemsCell(row.items),
    createdAt: String(row.createdAt ?? ""),
  };
}

export function parseBundleInput(body: unknown): BundleInput {
  if (!body || typeof body !== "object") throw new Error("Body JSON tidak valid.");
  const b = body as Record<string, unknown>;

  const name = String(b.name ?? "").trim();
  const season = String(b.season ?? "").trim();
  const items = Array.isArray(b.items)
    ? b.items.map((v) => String(v).trim()).filter(Boolean)
    : [];

  if (!name) throw new Error("Nama bundel wajib diisi.");
  if (!season) throw new Error("Musim (season) wajib diisi, mis. Spring 2026.");
  if (items.length === 0) throw new Error("Pilih minimal 1 produk untuk bundel.");
  if (items.length > 20) throw new Error("Produk dalam satu bundel maksimal 20.");

  return {
    name,
    season,
    description: String(b.description ?? "").trim(),
    cover: String(b.cover ?? "").trim(),
    active: b.active === undefined ? true : Boolean(b.active),
    sortOrder: toNumber(b.sortOrder),
    items,
  };
}

function bundleToParams(input: BundleInput): Record<string, string> {
  return {
    name: input.name,
    season: input.season,
    description: input.description,
    cover: input.cover,
    active: input.active ? "true" : "false",
    sortOrder: String(input.sortOrder),
    items: JSON.stringify(input.items),
  };
}

export async function sheetListBundles(
  options: { revalidate?: number } = {},
): Promise<Bundle[]> {
  const data = await sheetAction("bundles", {}, options);
  const rows = (data.bundles as RawRow[] | undefined) ?? [];
  return rows.map(normalizeSheetBundle).filter((b) => b.id && b.name);
}

export async function sheetCreateBundle(input: BundleInput): Promise<Bundle> {
  const id = `b_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const data = await sheetAction("bundleCreate", { id, ...bundleToParams(input) });
  return normalizeSheetBundle((data.bundle as RawRow) ?? { id });
}

export async function sheetUpdateBundle(id: string, input: BundleInput): Promise<Bundle> {
  const data = await sheetAction("bundleUpdate", { id, ...bundleToParams(input) });
  return normalizeSheetBundle((data.bundle as RawRow) ?? {});
}

export async function sheetDeleteBundle(id: string): Promise<void> {
  await sheetAction("bundleDelete", { id });
}

function categoryDisplayName(slug: string): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

function staticLooksAsBundles(pool: Product[]): ResolvedBundle[] {
  const byId = new Map(pool.map((p) => [p.id, p]));
  return fallbackLooks.map((look) => ({
    id: look.slug,
    name: look.title,
    season: "Special Collection",
    description: look.description,
    cover: look.cover ?? "",
    coverAlt: look.coverAlt,
    items: look.items.map((item) => ({
      role: item.role,
      product: item.productId ? (byId.get(item.productId) ?? null) : null,
      placeholderName: item.placeholderName,
    })),
  }));
}

/**
 * Bundel aktif untuk halaman GAYA Kita: dari Google Sheet (cache 60 detik),
 * ter-resolve ke produk katalog. Bila belum ada bundel aktif / Sheet belum
 * terkonfigurasi, pakai looks statis di src/data/looks.ts sebagai fallback.
 */
export async function getSiteBundles(): Promise<ResolvedBundle[]> {
  if (!isSheetConfigured) {
    return staticLooksAsBundles(fallbackProducts);
  }
  try {
    const [bundles, sheetProducts] = await Promise.all([
      sheetListBundles({ revalidate: 60 }),
      sheetListProducts({ revalidate: 60 }),
    ]);
    const pool = sheetProducts.length ? sheetProducts : fallbackProducts;
    const byId = new Map(pool.map((p) => [p.id, p]));
    const active = bundles
      .filter((b) => b.active)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

    const resolved: ResolvedBundle[] = [];
    for (const bundle of active) {
      const items: ResolvedBundleItem[] = [];
      for (const pid of bundle.items) {
        const product = byId.get(pid);
        if (!product) continue;
        items.push({ role: categoryDisplayName(product.category), product });
      }
      if (items.length === 0) continue;
      resolved.push({
        id: bundle.id,
        name: bundle.name,
        season: bundle.season || "Special Collection",
        description: bundle.description,
        cover: bundle.cover || items[0]?.product?.image || "",
        coverAlt: bundle.name,
        items,
      });
    }
    return resolved.length ? resolved : staticLooksAsBundles(pool);
  } catch {
    return staticLooksAsBundles(fallbackProducts);
  }
}

/**
 * Produk untuk etalase publik: dari Google Sheet (cache 60 detik),
 * dengan fallback ke data statis selama Sheet belum terisi/terkonfigurasi.
 */
export async function getSiteProducts(): Promise<Product[]> {
  if (!isSheetConfigured) return fallbackProducts;
  try {
    const products = await sheetListProducts({ revalidate: 60 });
    return products.length ? products : fallbackProducts;
  } catch {
    return fallbackProducts;
  }
}
