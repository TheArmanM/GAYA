"use client";

// Dashboard admin — route ini tidak ditautkan dari halaman publik.
// Guard di sini hanya untuk tampilan; keamanan tulis data ditegakkan
// oleh firestore.rules/storage.rules (hanya email admin yang boleh write).

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { LayoutDashboard, LogOut, Package } from "lucide-react";
import { auth } from "@/lib/firebase";
import { isAdminEmail } from "@/lib/admin";
import { fetchCategories, fetchProducts } from "@/lib/products";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [productCount, setProductCount] = useState<number | null>(null);
  const [categoryCount, setCategoryCount] = useState<number | null>(null);

  useEffect(() => {
    if (!auth) {
      router.replace("/admin/login");
      return;
    }
    const authInstance = auth;

    const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
      if (!currentUser || !isAdminEmail(currentUser.email)) {
        if (currentUser) void signOut(authInstance);
        router.replace("/admin/login");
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
    fetchProducts().then((items) => {
      if (active) setProductCount(items.length);
    });
    fetchCategories().then((items) => {
      if (active) setCategoryCount(items.length);
    });
    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogout() {
    if (auth) await signOut(auth);
    router.push("/admin/login");
    router.refresh();
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-[#fffaf5] flex items-center justify-center px-5">
        <p className="text-sm text-gray-500">Memeriksa sesi admin...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-5 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <LayoutDashboard size={24} className="text-[#d65a55]" />
              Dashboard Admin
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Masuk sebagai {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white border border-[#eee2db] hover:border-[#df625e] text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          <div className="bg-white border border-[#eee2db] rounded-2xl p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-500">
              <Package size={16} className="text-[#d65a55]" />
              Produk
            </p>
            <p className="text-3xl font-bold mt-3">
              {productCount ?? "..."}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Dari Firestore (fallback ke data statis bila collection kosong).
            </p>
          </div>

          <div className="bg-white border border-[#eee2db] rounded-2xl p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-500">
              <LayoutDashboard size={16} className="text-[#d65a55]" />
              Kategori
            </p>
            <p className="text-3xl font-bold mt-3">
              {categoryCount ?? "..."}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Dari Firestore (fallback ke data statis bila collection kosong).
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#eee2db] rounded-2xl p-6 mt-4">
          <h2 className="font-semibold">Catatan pengelolaan data</h2>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            Tambah atau ubah produk lewat Firestore Console, atau jalankan
            ulang seed dari data statis dengan{" "}
            <code className="bg-[#fff4ec] px-1.5 py-0.5 rounded text-[#c83d42]">
              npm run seed:firebase
            </code>
            . Pengunjung web hanya membaca etalase dan klik link affiliate —
            mereka tidak pernah diminta login.
          </p>
          <Link
            href="/"
            className="inline-block mt-4 text-sm font-semibold text-[#c81e1e] hover:underline"
          >
            ← Lihat halaman publik
          </Link>
        </div>
      </div>
    </main>
  );
}
