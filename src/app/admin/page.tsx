"use client";

// Dashboard admin — route tidak ditautkan dari halaman publik.
// Data produk diambil dari & disimpan ke Google Sheet lewat
// API route server (/api/admin/*). Guard UI di sini hanya tampilan;
// keamanan ditegakkan verifikasi token di server + rules.

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import BrandLogo from "@/components/BrandLogo";
import {
  categories,
  DESTINATIONS,
  getDestinationLabel,
  PRODUCT_TAGS,
  type Destination,
  type Product,
  type ProductTag,
} from "@/data/products";

type Bundle = {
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

type BundleForm = {
  name: string;
  season: string;
  description: string;
  sortOrder: string;
  active: boolean;
};

type VisitorsSummary = {
  today: number;
  totalLast7Days: number;
  days: { date: string; count: number }[];
};

type ProductForm = {
  name: string;
  price: string;
  category: string;
  destination: Destination;
  tags: ProductTag[];
  affiliateUrl: string;
};

type SelectedFile = {
  file: File;
  previewUrl: string;
};

const emptyForm: ProductForm = {
  name: "",
  price: "",
  category: categories[0]?.slug ?? "",
  destination: "shopee",
  tags: [],
  affiliateUrl: "",
};

const emptyBundleForm: BundleForm = {
  name: "",
  season: "",
  description: "",
  sortOrder: "0",
  active: true,
};

const DESTINATION_BADGE: Record<Destination, string> = {
  shopee: "bg-orange-100 text-orange-700",
  tiktok: "bg-gaya-wine-dark text-gaya-cream-light",
  "lynk.id": "bg-violet-100 text-violet-700",
  clicky: "bg-sky-100 text-sky-700",
};

function formatPrice(price: number): string {
  return `Rp${price.toLocaleString("id-ID")}`;
}

function linkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.length > 28 ? `${url.slice(0, 28)}...` : url;
  }
}

// Kompres gambar sebelum upload ke Google Drive (lewat Apps Script):
// sisi terpanjang maks 1200px, JPEG kualitas 0.82. Latar putih untuk
// PNG transparan. Hasil dikirim sebagai base64 ke /api/admin/upload.
async function compressImageToJpeg(file: File): Promise<{ blob: Blob; name: string }> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1200;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser tidak mendukung kompresi gambar.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.82),
  );
  if (!blob) throw new Error("Gagal mengompres gambar.");
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-") || "image";
  return { blob, name: `${base}.jpg` };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca gambar."));
    reader.readAsDataURL(blob);
  });
}

type AdminFetch = (
  path: string,
  init?: RequestInit,
) => Promise<Record<string, unknown> | null>;

async function fetchDashboardData(adminFetch: AdminFetch) {
  let products: Product[] = [];
  let productsError = "";
  try {
    const data = await adminFetch("/api/admin/products");
    products = (data?.products as Product[] | undefined) ?? [];
  } catch (err) {
    productsError =
      err instanceof Error ? err.message : "Gagal memuat produk dari Google Sheet.";
  }

  let visitors: VisitorsSummary | null = null;
  try {
    const data = await adminFetch("/api/admin/visitors");
    visitors = (data?.visitors as VisitorsSummary | undefined) ?? null;
  } catch {
    visitors = null;
  }

  return { products, visitors, productsError };
}

function VisitorLineChart({ days }: { days: { date: string; count: number }[] }) {
  const width = 640;
  const height = 240;
  const padL = 36;
  const padR = 16;
  const padT = 20;
  const padB = 38;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const max = Math.max(1, ...days.map((d) => d.count));
  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]));

  const x = (i: number) => padL + (days.length <= 1 ? chartW / 2 : (i / (days.length - 1)) * chartW);
  const y = (count: number) => padT + chartH - (count / max) * chartH;
  const points = days.map((d, i) => `${x(i)},${y(d.count)}`).join(" ");
  const axisY = padT + chartH;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Grafik tren pengunjung 7 hari">
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={padL} x2={width - padR} y1={y(tick)} y2={y(tick)} stroke="#E8C4C4" strokeWidth="1" />
          <text x={padL - 8} y={y(tick)} textAnchor="end" dominantBaseline="central" fontSize="11" fill="#8A5A68">
            {tick}
          </text>
        </g>
      ))}
      {days.length > 1 && (
        <polygon
          points={`${points} ${x(days.length - 1)},${axisY} ${x(0)},${axisY}`}
          fill="#6E3447"
          opacity="0.10"
        />
      )}
      {days.length > 1 && (
        <polyline
          points={points}
          fill="none"
          stroke="#6E3447"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {days.map((day, i) => (
        <g key={day.date}>
          <circle cx={x(i)} cy={y(day.count)} r="4.5" fill="#ffffff" stroke="#6E3447" strokeWidth="2.5" />
          <text x={x(i)} y={y(day.count) - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#6E3447">
            {day.count}
          </text>
          <text x={x(i)} y={height - 14} textAnchor="middle" fontSize="11" fill="#8A5A68">
            {new Date(`${day.date}T00:00:00`).toLocaleDateString("id-ID", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </text>
        </g>
      ))}
      <line x1={padL} x2={width - padR} y1={axisY} y2={axisY} stroke="#E8C4C4" strokeWidth="1" />
    </svg>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);
  const [visitors, setVisitors] = useState<VisitorsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [destinationFilter, setDestinationFilter] = useState<"all" | Destination>("all");
  const [copiedId, setCopiedId] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [bundlesLoading, setBundlesLoading] = useState(true);
  const [bundlesError, setBundlesError] = useState("");
  const [bundleFormOpen, setBundleFormOpen] = useState(false);
  const [editingBundleId, setEditingBundleId] = useState<string | null>(null);
  const [bundleForm, setBundleForm] = useState<BundleForm>(emptyBundleForm);
  const [bundleCoverFile, setBundleCoverFile] = useState<File | null>(null);
  const [bundleCoverPreview, setBundleCoverPreview] = useState("");
  const [bundleCoverUrl, setBundleCoverUrl] = useState("");
  const [bundleProductIds, setBundleProductIds] = useState<string[]>([]);
  const [bundleSaving, setBundleSaving] = useState(false);
  const [bundleToDelete, setBundleToDelete] = useState<Bundle | null>(null);
  const [bundleDeleteLoading, setBundleDeleteLoading] = useState(false);

  const adminFetch = useCallback(async (path: string, init: RequestInit = {}) => {
    const currentUser = auth?.currentUser;
    if (!currentUser) throw new Error("Sesi admin tidak ditemukan. Silakan login ulang.");
    const token = await currentUser.getIdToken();
    const res = await fetch(path, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) {
      throw new Error(String(data?.error ?? `Request gagal (HTTP ${res.status})`));
    }
    return data;
  }, []);

  const loadData = useCallback(async () => {
    const result = await fetchDashboardData(adminFetch);
    setProducts(result.products);
    setVisitors(result.visitors);
    if (result.productsError) setError(result.productsError);
    setLoading(false);
  }, [adminFetch]);

  const loadBundles = useCallback(async () => {
    setBundlesLoading(true);
    try {
      const data = await adminFetch("/api/admin/bundles");
      setBundles((data?.bundles as Bundle[] | undefined) ?? []);
      setBundlesError("");
    } catch (err) {
      setBundlesError(err instanceof Error ? err.message : "Gagal memuat bundel.");
    } finally {
      setBundlesLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    if (!auth) {
      router.replace("/singdue/login");
      return;
    }
    const authInstance = auth;

    const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
      if (!currentUser) {
        router.replace("/singdue/login");
        return;
      }
      setUser(currentUser);
      setChecking(false);
    });

    return unsubscribe;
  }, [router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void (async () => {
      const result = await fetchDashboardData(adminFetch);
      if (!active) return;
      setProducts(result.products);
      setVisitors(result.visitors);
      if (result.productsError) setError(result.productsError);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user, adminFetch]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void (async () => {
      try {
        const data = await adminFetch("/api/admin/bundles");
        if (!active) return;
        setBundles((data?.bundles as Bundle[] | undefined) ?? []);
        setBundlesError("");
      } catch (err) {
        if (!active) return;
        setBundlesError(err instanceof Error ? err.message : "Gagal memuat bundel.");
      } finally {
        if (active) setBundlesLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, adminFetch]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword) ||
        product.affiliateUrl.toLowerCase().includes(keyword);
      const matchDestination =
        destinationFilter === "all" || product.destination === destinationFilter;
      return matchSearch && matchDestination;
    });
  }, [products, search, destinationFilter]);

  function clearSelectedFiles() {
    setSelectedFiles((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setEditingProduct(null);
    setForm(emptyForm);
    setExistingImages([]);
    clearSelectedFiles();
  }

  function openCreateForm() {
    closeForm();
    setFormOpen(true);
    setSuccess("");
    setError("");
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      destination: product.destination,
      tags: product.tags ?? [],
      affiliateUrl: product.affiliateUrl,
    });
    setExistingImages(product.images?.length ? product.images : product.image ? [product.image] : []);
    clearSelectedFiles();
    setFormOpen(true);
    setSuccess("");
    setError("");
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!picked.length) return;
    const remaining = 4 - existingImages.length - selectedFiles.length;
    if (picked.length > remaining) {
      setError(`Gambar maksimal 4. Saat ini sudah ada ${existingImages.length + selectedFiles.length} gambar.`);
      return;
    }
    setError("");
    setSelectedFiles((prev) => [
      ...prev,
      ...picked.map((file) => ({ file, previewUrl: URL.createObjectURL(file) })),
    ]);
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function uploadSelectedFiles(): Promise<string[]> {
    return Promise.all(
      selectedFiles.map(async ({ file }) => {
        const { blob, name } = await compressImageToJpeg(file);
        const dataBase64 = await blobToBase64(blob);
        const data = await adminFetch("/api/admin/upload", {
          method: "POST",
          body: JSON.stringify({ name, mimeType: "image/jpeg", dataBase64 }),
        });
        const url = String(data?.url ?? "");
        if (!url) throw new Error("Upload ke Google Drive gagal: URL gambar tidak diterima.");
        return url;
      }),
    );
  }

  function toggleTag(tag: ProductTag) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const totalImages = existingImages.length + selectedFiles.length;
    if (!editingId && (selectedFiles.length < 3 || selectedFiles.length > 4)) {
      setError("Upload gambar minimal 3 dan maksimal 4 gambar.");
      return;
    }
    if (editingId && (totalImages < 1 || totalImages > 4)) {
      setError("Total gambar harus 1-4. Upload atau pertahankan minimal 1 gambar.");
      return;
    }

    setSaving(true);
    try {
      const uploadedUrls = await uploadSelectedFiles();
      const finalImages = [...existingImages, ...uploadedUrls];
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        // Harga coret lama di luar form dipertahankan saat edit.
        originalPrice: editingProduct?.originalPrice,
        category: form.category,
        image: finalImages[0],
        images: finalImages,
        tags: form.tags,
        destination: form.destination,
        affiliateUrl: form.affiliateUrl.trim(),
      };
      if (editingId) {
        await adminFetch(`/api/admin/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Produk berhasil diperbarui di Google Sheet.");
      } else {
        await adminFetch("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Produk baru berhasil disimpan ke Google Sheet.");
      }
      closeForm();
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal menyimpan produk.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  function openCreateBundleForm() {
    setEditingBundleId(null);
    setBundleForm(emptyBundleForm);
    setBundleCoverFile(null);
    setBundleCoverPreview("");
    setBundleCoverUrl("");
    setBundleProductIds([]);
    setError("");
    setSuccess("");
    setBundleFormOpen(true);
  }

  function openEditBundleForm(bundle: Bundle) {
    setEditingBundleId(bundle.id);
    setBundleForm({
      name: bundle.name,
      season: bundle.season,
      description: bundle.description,
      sortOrder: String(bundle.sortOrder ?? 0),
      active: bundle.active,
    });
    setBundleCoverFile(null);
    setBundleCoverPreview("");
    setBundleCoverUrl(bundle.cover ?? "");
    setBundleProductIds(bundle.items ?? []);
    setError("");
    setSuccess("");
    setBundleFormOpen(true);
  }

  function closeBundleForm() {
    setBundleFormOpen(false);
    if (bundleCoverPreview) URL.revokeObjectURL(bundleCoverPreview);
  }

  function toggleBundleProduct(id: string) {
    setBundleProductIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function toggleBundleActive(bundle: Bundle) {
    setError("");
    setSuccess("");
    try {
      await adminFetch(`/api/admin/bundles/${bundle.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: bundle.name,
          season: bundle.season,
          description: bundle.description,
          cover: bundle.cover,
          active: !bundle.active,
          sortOrder: bundle.sortOrder,
          items: bundle.items,
        }),
      });
      setSuccess(
        `Bundel "${bundle.name}" sekarang ${!bundle.active ? "aktif" : "nonaktif"}.`,
      );
      await loadBundles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status bundel.");
    }
  }

  async function handleBundleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!bundleForm.name.trim()) return setError("Nama bundel wajib diisi.");
    if (!bundleForm.season.trim())
      return setError("Musim (season) wajib diisi, mis. Spring 2026.");
    if (bundleProductIds.length === 0)
      return setError("Pilih minimal 1 produk untuk bundel.");

    setBundleSaving(true);
    try {
      let cover = bundleCoverUrl;
      if (bundleCoverFile) {
        const { blob, name } = await compressImageToJpeg(bundleCoverFile);
        const dataBase64 = await blobToBase64(blob);
        const uploaded = await adminFetch("/api/admin/upload", {
          method: "POST",
          body: JSON.stringify({ name, mimeType: "image/jpeg", dataBase64 }),
        });
        cover = String(uploaded?.url ?? "");
        if (!cover) throw new Error("Upload cover ke Google Drive gagal.");
      }

      const payload = {
        name: bundleForm.name.trim(),
        season: bundleForm.season.trim(),
        description: bundleForm.description.trim(),
        cover,
        active: bundleForm.active,
        sortOrder: Number(bundleForm.sortOrder) || 0,
        items: bundleProductIds,
      };

      if (editingBundleId) {
        await adminFetch(`/api/admin/bundles/${editingBundleId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Bundel berhasil diperbarui.");
      } else {
        await adminFetch("/api/admin/bundles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Bundel baru berhasil disimpan.");
      }

      closeBundleForm();
      await loadBundles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan bundel.");
    } finally {
      setBundleSaving(false);
    }
  }

  async function handleDeleteBundle() {
    if (!bundleToDelete) return;
    setBundleDeleteLoading(true);
    setError("");
    setSuccess("");
    try {
      await adminFetch(`/api/admin/bundles/${bundleToDelete.id}`, {
        method: "DELETE",
      });
      setSuccess(`Bundel "${bundleToDelete.name}" dihapus.`);
      setBundleToDelete(null);
      await loadBundles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus bundel.");
    } finally {
      setBundleDeleteLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    setError("");
    try {
      await adminFetch(`/api/admin/products/${deleting.id}`, { method: "DELETE" });
      setSuccess(`Produk “${deleting.name}” dihapus dari Google Sheet.`);
      setDeleting(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus produk.");
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleLogout() {
    if (auth) await signOut(auth);
    router.push("/singdue/login");
    router.refresh();
  }

  async function copyLink(product: Product) {
    try {
      await navigator.clipboard.writeText(product.affiliateUrl);
      setCopiedId(product.id);
      window.setTimeout(() => setCopiedId(""), 1500);
    } catch {
      setError("Tidak bisa menyalin link di browser ini.");
    }
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-gaya-cream flex items-center justify-center px-5">
        <p className="text-sm text-gaya-text">Memeriksa sesi admin...</p>
      </main>
    );
  }

  const inputClass =
    "w-full bg-gaya-cream border border-gaya-blush/70 rounded-xl py-2.5 px-3.5 text-sm outline-none focus:border-gaya-gold transition";
  const labelClass =
    "block text-xs font-semibold tracking-wide text-gaya-text uppercase mb-1.5";

  return (
    <main className="min-h-screen bg-gaya-cream px-5 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="utama" className="h-14 w-auto" />
            <div>
              <h1 className="font-cormorant text-3xl font-semibold text-gaya-wine">Dashboard Admin</h1>
              <p className="mt-1 text-sm text-gaya-text">Sesi admin aktif · data produk di Google Sheet</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gaya-cream-light border border-gaya-blush/70 hover:border-gaya-gold text-sm font-semibold px-4 py-2.5 rounded-full transition"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-gaya-text">
              <Package size={16} className="text-gaya-wine" />
              Jumlah Produk
            </p>
            <p className="mt-3 font-cormorant text-4xl font-semibold text-gaya-wine">{loading ? "..." : products.length}</p>
            <p className="text-xs text-gaya-text mt-2">Dari Google Sheet (tab Products).</p>
          </div>

          <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-gaya-text">
              <Users size={16} className="text-gaya-wine" />
              Pengunjung Hari Ini
            </p>
            <p className="mt-3 font-cormorant text-4xl font-semibold text-gaya-wine">{visitors ? visitors.today : "—"}</p>
            <p className="text-xs text-gaya-text mt-2">Unik per browser, hari ini (Asia/Jakarta).</p>
          </div>

          <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-gaya-text">
              <CalendarDays size={16} className="text-gaya-wine" />
              7 Hari Terakhir
            </p>
            <p className="mt-3 font-cormorant text-4xl font-semibold text-gaya-wine">{visitors ? visitors.totalLast7Days : "—"}</p>
            <p className="text-xs text-gaya-text mt-2">Total pengunjung unik 7 hari terakhir.</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-gaya-blush/70 bg-gaya-cream-light p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="font-cormorant text-xl font-semibold text-gaya-wine">
              Sumber Data Pemilihan Produk
            </p>
            <p className="mt-0.5 text-xs text-gaya-text">
              Riset produk TikTok Shop yang sedang naik sebelum ditambahkan ke etalase:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://www.fastmoss.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gaya-wine px-5 text-sm font-semibold text-gaya-wine transition hover:bg-gaya-wine hover:text-gaya-cream-light"
            >
              FastMoss
              <ExternalLink size={14} />
            </a>
            <a
              href="https://www.kalodata.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gaya-wine px-5 text-sm font-semibold text-gaya-wine transition hover:bg-gaya-wine hover:text-gaya-cream-light"
            >
              Kalodata
              <ExternalLink size={14} />
            </a>
          </div>
        </div>

        {visitors && (
          <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6 mt-4">
            <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">Tren pengunjung 7 hari</h2>
            <div className="mt-4">
              <VisitorLineChart days={visitors.days} />
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-gaya-wine bg-gaya-blush/30 border border-gaya-blush/70 rounded-xl px-4 py-3">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            {success}
          </p>
        )}

        {formOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 overflow-y-auto px-4 py-8">
            <div className="min-h-full flex items-start justify-center">
          <form onSubmit={handleSubmit} className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6 w-full max-w-2xl shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">{editingId ? "Edit Produk" : "Tambah Produk"}</h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Tutup form"
                className="text-gaya-text hover:text-gaya-wine-dark"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <div className="sm:col-span-2">
                <label htmlFor="p-name" className={labelClass}>Nama produk</label>
                <input id="p-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Nama produk" />
              </div>
              <div>
                <label htmlFor="p-price" className={labelClass}>Harga (Rp)</label>
                <input id="p-price" required type="number" min="0" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} placeholder="49000" />
              </div>
              <div>
                <label htmlFor="p-category" className={labelClass}>Kategori</label>
                <select id="p-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-destination" className={labelClass}>Direct ke</label>
                <select id="p-destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value as Destination })} className={inputClass}>
                  {DESTINATIONS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <span className={labelClass}>Tag produk</span>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_TAGS.map((tag) => {
                    const active = form.tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(tag)}
                        className={`inline-flex min-h-[40px] items-center rounded-full border px-4 text-sm font-semibold transition ${
                          active
                            ? "border-gaya-wine bg-gaya-wine text-gaya-cream-light"
                            : "border-gaya-blush/70 bg-gaya-cream text-gaya-wine hover:border-gaya-gold"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs text-gaya-text">
                  Boleh pilih lebih dari satu tag (mis. Hot + Sale).
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className={labelClass}>
                  Upload gambar {editingId ? "(total 1-4 gambar)" : "(minimal 3, maksimal 4 gambar)"}
                </span>
                <label
                  htmlFor="p-images"
                  className="flex items-center justify-center gap-2 border-2 border-dashed border-gaya-blush/60 hover:border-gaya-gold bg-gaya-cream rounded-xl py-6 px-4 text-sm font-semibold text-gaya-text cursor-pointer transition"
                >
                  <Upload size={18} className="text-gaya-wine" />
                  {selectedFiles.length
                    ? `${selectedFiles.length} gambar baru dipilih`
                    : "Klik untuk memilih gambar dari perangkat"}
                </label>
                <input
                  id="p-images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <p className="text-xs text-gaya-text mt-2">
                  {editingId
                    ? `Gambar tersimpan: ${existingImages.length} · baru dipilih: ${selectedFiles.length} · total maksimal 4`
                    : `Sudah dipilih: ${selectedFiles.length}/4 — minimal 3 gambar`}
                </p>
                {(existingImages.length > 0 || selectedFiles.length > 0) && (
                  <div className="flex flex-wrap gap-3 mt-3">
                    {existingImages.map((url, index) => (
                      <div key={`existing-${url}-${index}`} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Gambar produk tersimpan ${index + 1}`} className="w-24 h-24 object-cover rounded-xl border border-gaya-blush/70 bg-gaya-cream" />
                        <button
                          type="button"
                          aria-label={`Hapus gambar tersimpan ${index + 1}`}
                          onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== index))}
                          className="absolute -top-2 -right-2 bg-gaya-cream-light border border-gaya-blush/70 rounded-full p-1 text-gaya-text hover:text-red-600 shadow-sm"
                        >
                          <X size={13} />
                        </button>
                        <span className="block text-center text-[11px] text-gaya-text mt-1">tersimpan</span>
                      </div>
                    ))}
                    {selectedFiles.map((item, index) => (
                      <div key={`selected-${item.file.name}-${index}`} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.previewUrl} alt={`Pratinjau gambar baru ${index + 1}`} className="w-24 h-24 object-cover rounded-xl border border-gaya-blush/70 bg-gaya-cream" />
                        <button
                          type="button"
                          aria-label={`Hapus gambar baru ${index + 1}`}
                          onClick={() => removeSelectedFile(index)}
                          className="absolute -top-2 -right-2 bg-gaya-cream-light border border-gaya-blush/70 rounded-full p-1 text-gaya-text hover:text-red-600 shadow-sm"
                        >
                          <X size={13} />
                        </button>
                        <span className="block text-center text-[11px] text-gaya-text mt-1">baru</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="p-affiliate-url" className={labelClass}>Link affiliate</label>
                <input id="p-affiliate-url" required type="url" value={form.affiliateUrl} onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })} className={inputClass} placeholder="https://..." />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button type="submit" disabled={saving} className="bg-gaya-wine hover:bg-gaya-wine-dark disabled:opacity-60 text-gaya-cream-light text-sm font-semibold px-5 py-2.5 rounded-xl transition">
                {saving
                  ? selectedFiles.length
                    ? "Mengupload gambar & menyimpan..."
                    : "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Tambah ke Google Sheet"}
              </button>
              <button type="button" onClick={closeForm} className="bg-gaya-cream-light border border-gaya-blush/70 text-sm font-semibold px-5 py-2.5 rounded-xl">
                Batal
              </button>
            </div>
          </form>
            </div>
          </div>
        )}

        <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl mt-4 overflow-hidden">
          <div className="p-5 border-b border-gaya-blush/60 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">Tabel Produk <span className="text-sm font-normal text-gaya-text">(Google Sheet)</span></h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gaya-text" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari produk..." className="bg-gaya-cream border border-gaya-blush/70 rounded-xl py-2 pl-9 pr-3 text-sm outline-none focus:border-gaya-gold w-full sm:w-56" />
              </div>
              <select value={destinationFilter} onChange={(e) => setDestinationFilter(e.target.value as "all" | Destination)} className="bg-gaya-cream border border-gaya-blush/70 rounded-xl py-2 px-3 text-sm outline-none focus:border-gaya-gold">
                <option value="all">Semua tujuan</option>
                {DESTINATIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-gaya-wine px-4 text-sm font-semibold text-gaya-cream-light transition hover:bg-gaya-wine-dark"
              >
                <Plus size={16} />
                Tambah Produk
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-gaya-text bg-gaya-cream">
                  <th className="px-5 py-3 font-semibold">Produk</th>
                  <th className="px-5 py-3 font-semibold">Kategori</th>
                  <th className="px-5 py-3 font-semibold">Harga</th>
                  <th className="px-5 py-3 font-semibold">Direct ke</th>
                  <th className="px-5 py-3 font-semibold">Link Produk</th>
                  <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-gaya-text">Memuat produk dari Google Sheet...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-gaya-text">
                    {products.length === 0 ? "Belum ada produk. Tambahkan produk pertama lewat tombol Tambah Produk." : "Tidak ada produk yang cocok dengan pencarian/filter."}
                  </td></tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="border-t border-gaya-blush/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={product.images?.[0] ?? product.image} alt={product.name} className="w-11 h-11 rounded-lg object-cover bg-gaya-cream border border-gaya-blush/70" />
                          <div>
                            <p className="font-semibold text-gaya-wine-dark">{product.name}</p>
                            {product.tags.length > 0 && (
                              <span className="mt-0.5 flex flex-wrap gap-1">
                                {product.tags.map((tag) => (
                                  <span key={tag} className="rounded-full bg-gaya-wine px-2 py-0.5 text-[11px] font-bold text-gaya-cream-light">{tag}</span>
                                ))}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gaya-text">{product.category}</td>
                      <td className="px-5 py-3">
                        <span className="font-bold text-gaya-wine">{formatPrice(product.price)}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block text-xs font-bold rounded-full px-2.5 py-1 ${DESTINATION_BADGE[product.destination] ?? "bg-gaya-cream text-gaya-wine-dark"}`}>
                          {getDestinationLabel(product.destination)}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <a href={product.affiliateUrl} target="_blank" rel="sponsored noopener noreferrer" className="flex items-center gap-1 text-gaya-wine font-semibold hover:underline">
                            {linkHost(product.affiliateUrl)}
                            <ExternalLink size={14} />
                          </a>
                          <button type="button" onClick={() => copyLink(product)} aria-label={`Salin link ${product.name}`} className="text-gaya-text hover:text-gaya-wine-dark">
                            {copiedId === product.id ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button type="button" onClick={() => openEditForm(product)} aria-label={`Edit ${product.name}`} className="flex items-center gap-1 border border-gaya-blush/70 hover:border-gaya-gold rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                            <Pencil size={14} /> Edit
                          </button>
                          <button type="button" onClick={() => setDeleting(product)} aria-label={`Hapus ${product.name}`} className="flex items-center gap-1 border border-gaya-blush/70 text-gaya-wine hover:bg-gaya-blush/30 rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                            <Trash2 size={14} /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl mt-4 overflow-hidden">
          <div className="p-5 border-b border-gaya-blush/60 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div>
              <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">Bundling — GAYA Kita</h2>
              <p className="text-sm text-gaya-text mt-1">
                Padu padan produk per season yang tampil di halaman GAYA Kita. Atur nama, musim, dan urutannya di sini.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateBundleForm}
              className="flex items-center gap-2 bg-gaya-wine hover:bg-gaya-wine-dark text-gaya-cream-light text-sm font-semibold px-4 py-2.5 rounded-full transition"
            >
              <Plus size={16} />
              Tambah Bundling
            </button>
          </div>

          {bundlesError && (
            <p role="alert" className="mx-5 mt-4 text-sm text-gaya-wine bg-gaya-blush/30 border border-gaya-blush/70 rounded-xl px-4 py-3">
              Belum bisa memuat bundel: {bundlesError} Pastikan Code.gs versi terbaru sudah di-deploy.
            </p>
          )}

          <div className="p-5 space-y-3">
            {bundlesLoading ? (
              <p className="text-sm text-gaya-text">Memuat bundel...</p>
            ) : bundles.length === 0 ? (
              <p className="text-sm text-gaya-text">
                Belum ada bundel. Buat bundel pertamamu dengan tombol Tambah Bundling.
              </p>
            ) : (
              bundles.map((bundle) => {
                const firstProduct = products.find((p) => p.id === bundle.items[0]);
                const coverSrc = bundle.cover || firstProduct?.image || "";
                return (
                  <div
                    key={bundle.id}
                    className="flex flex-wrap items-center gap-4 rounded-xl border border-gaya-blush/60 bg-gaya-cream p-4"
                  >
                    {coverSrc ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={coverSrc}
                        alt=""
                        className="h-14 w-14 rounded-lg object-cover border border-gaya-blush/70"
                      />
                    ) : (
                      <div
                        className="h-14 w-14 rounded-lg bg-gaya-blush/40 border border-gaya-blush/70"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-cormorant text-xl font-semibold leading-tight text-gaya-wine">
                        {bundle.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gaya-text">
                        {bundle.season} · {bundle.items.length} produk · urutan {bundle.sortOrder}
                      </p>
                    </div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                        bundle.active
                          ? "bg-gaya-wine text-gaya-cream-light"
                          : "bg-gaya-blush/50 text-gaya-wine"
                      }`}
                    >
                      {bundle.active ? "Aktif" : "Nonaktif"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleBundleActive(bundle)}
                        className="flex items-center gap-1 border border-gaya-blush/70 hover:border-gaya-gold rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {bundle.active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditBundleForm(bundle)}
                        aria-label={`Edit bundel ${bundle.name}`}
                        className="flex items-center gap-1 border border-gaya-blush/70 hover:border-gaya-gold rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setBundleToDelete(bundle)}
                        aria-label={`Hapus bundel ${bundle.name}`}
                        className="flex items-center gap-1 border border-gaya-blush/70 text-gaya-wine hover:bg-gaya-blush/30 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <Trash2 size={14} /> Hapus
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <Link href="/" className="inline-block mt-5 text-sm font-semibold text-gaya-wine hover:underline">
          ← Lihat halaman publik
        </Link>
      </div>

      {bundleFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 overflow-y-auto px-4 py-8">
          <div className="min-h-full flex items-start justify-center">
            <form
              onSubmit={handleBundleSubmit}
              className="bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl p-6 w-full max-w-2xl shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">
                  {editingBundleId ? "Edit Bundling" : "Tambah Bundling"}
                </h2>
                <button
                  type="button"
                  onClick={closeBundleForm}
                  aria-label="Tutup form bundel"
                  className="text-gaya-text hover:text-gaya-wine-dark"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="b-name" className={labelClass}>Nama Bundling *</label>
                  <input
                    id="b-name"
                    value={bundleForm.name}
                    onChange={(e) => setBundleForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="mis. Hangout Weekend"
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="b-season" className={labelClass}>Musim (Season) *</label>
                    <input
                      id="b-season"
                      value={bundleForm.season}
                      onChange={(e) => setBundleForm((f) => ({ ...f, season: e.target.value }))}
                      placeholder="mis. Spring 2026"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="b-sort" className={labelClass}>Urutan tampil</label>
                    <input
                      id="b-sort"
                      type="number"
                      value={bundleForm.sortOrder}
                      onChange={(e) => setBundleForm((f) => ({ ...f, sortOrder: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="b-desc" className={labelClass}>Deskripsi</label>
                  <textarea
                    id="b-desc"
                    rows={3}
                    value={bundleForm.description}
                    onChange={(e) => setBundleForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Ceritakan gaya padu padan bundel ini..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="b-cover" className={labelClass}>Foto cover (opsional)</label>
                  <input
                    id="b-cover"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setBundleCoverFile(file);
                      setBundleCoverPreview(file ? URL.createObjectURL(file) : "");
                    }}
                    className={inputClass}
                  />
                  {(bundleCoverPreview || bundleCoverUrl) && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={bundleCoverPreview || bundleCoverUrl}
                      alt="Pratinjau cover bundel"
                      className="mt-2 h-24 w-24 rounded-lg object-cover border border-gaya-blush/70"
                    />
                  )}
                  <p className="mt-1 text-xs text-gaya-text">
                    Kosongkan bila ingin memakai foto produk pertama dalam bundel.
                  </p>
                </div>

                <div>
                  <span className={labelClass}>Pilih Produk *</span>
                  <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-gaya-blush/70 bg-gaya-cream p-2">
                    {products.length === 0 ? (
                      <p className="px-2 py-3 text-sm text-gaya-text">
                        Belum ada produk di katalog. Tambahkan produk dulu.
                      </p>
                    ) : (
                      products.map((p) => (
                        <label
                          key={p.id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-gaya-cream-light"
                        >
                          <input
                            type="checkbox"
                            checked={bundleProductIds.includes(p.id)}
                            onChange={() => toggleBundleProduct(p.id)}
                            className="h-4 w-4 shrink-0 accent-gaya-wine"
                          />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.images?.[0] ?? p.image}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-md object-cover border border-gaya-blush/70"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-gaya-wine-dark">
                              {p.name}
                            </span>
                            <span className="block text-xs text-gaya-text">
                              {getDestinationLabel(p.destination)} · {formatPrice(p.price)}
                            </span>
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gaya-text">
                    {bundleProductIds.length} produk dipilih
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gaya-wine-dark">
                  <input
                    type="checkbox"
                    checked={bundleForm.active}
                    onChange={(e) =>
                      setBundleForm((f) => ({ ...f, active: e.target.checked }))
                    }
                    className="h-4 w-4 accent-gaya-wine"
                  />
                  Tampilkan di halaman GAYA Kita (aktif)
                </label>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  type="submit"
                  disabled={bundleSaving}
                  className="flex-1 bg-gaya-wine hover:bg-gaya-wine-dark disabled:opacity-60 text-gaya-cream-light text-sm font-semibold py-2.5 rounded-full transition"
                >
                  {bundleSaving
                    ? "Menyimpan..."
                    : editingBundleId
                      ? "Simpan Perubahan"
                      : "Simpan Bundling"}
                </button>
                <button
                  type="button"
                  disabled={bundleSaving}
                  onClick={closeBundleForm}
                  className="flex-1 border border-gaya-blush/70 text-sm font-semibold py-2.5 rounded-full"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bundleToDelete && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-5">
          <div className="bg-gaya-cream-light rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">Hapus bundel?</h2>
            <p className="mt-2 text-sm leading-relaxed text-gaya-text">
              Bundel “{bundleToDelete.name}” akan dihapus permanen dan tidak
              tampil lagi di halaman GAYA Kita.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                disabled={bundleDeleteLoading}
                onClick={handleDeleteBundle}
                className="flex-1 bg-gaya-wine hover:bg-gaya-wine-dark disabled:opacity-60 text-gaya-cream-light text-sm font-semibold py-2.5 rounded-full"
              >
                {bundleDeleteLoading ? "Menghapus..." : "Ya, Hapus"}
              </button>
              <button
                type="button"
                disabled={bundleDeleteLoading}
                onClick={() => setBundleToDelete(null)}
                className="flex-1 border border-gaya-blush/70 text-sm font-semibold py-2.5 rounded-full"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-5">
          <div className="bg-gaya-cream-light rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-cormorant text-2xl font-semibold text-gaya-wine">Hapus produk?</h2>
            <p className="text-sm text-gaya-text mt-2 leading-relaxed">
              Produk “{deleting.name}” akan dihapus permanen dari Google Sheet dan tidak tampil lagi di etalase.
            </p>
            <div className="flex gap-2 mt-6">
              <button type="button" disabled={deleteLoading} onClick={handleDelete} className="flex-1 bg-gaya-wine hover:bg-gaya-wine-dark disabled:opacity-60 text-gaya-cream-light text-sm font-semibold py-2.5 rounded-xl">
                {deleteLoading ? "Menghapus..." : "Ya, Hapus"}
              </button>
              <button type="button" disabled={deleteLoading} onClick={() => setDeleting(null)} className="flex-1 border border-gaya-blush/70 text-sm font-semibold py-2.5 rounded-xl">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
