import {
  destinationFromMarketplace,
  getDestinationLabel,
  isDestination,
  products as fallbackProducts,
  type Destination,
  type Product,
} from "@/data/products";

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
  badge?: string;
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
    badge: row.badge ? String(row.badge) : undefined,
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
    badge: b.badge ? String(b.badge).trim() : undefined,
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
    badge: input.badge ?? "",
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
