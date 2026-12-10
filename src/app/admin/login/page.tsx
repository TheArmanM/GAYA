"use client";

// Halaman login admin — sengaja TIDAK ditautkan dari navbar / halaman
// publik mana pun. Hanya bisa diakses dengan mengetik URL-nya langsung.
// Pengunjung web tidak pernah diarahkan ke halaman login.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { auth, isFirebaseConfigured } from "@/lib/firebase";

function errorMessage(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email atau password salah.";
    case "auth/user-disabled":
      return "Akun ini telah dinonaktifkan.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan login. Coba lagi nanti.";
    case "auth/network-request-failed":
      return "Koneksi jaringan gagal. Periksa internet kamu.";
    case "auth/operation-not-allowed":
      return "Login email/password belum diaktifkan di Firebase Console.";
    case "auth/api-key-not-valid":
    case "auth/invalid-api-key":
      return "Konfigurasi Firebase tidak valid di domain ini. Periksa env NEXT_PUBLIC_FIREBASE_* dan restriction API key.";
    case "auth/missing-email":
      return "Email belum diisi.";
    case "auth/missing-password":
      return "Password belum diisi.";
    default:
      return "Gagal login. Coba lagi.";
  }
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!auth || !isFirebaseConfigured) {
      setError("Firebase belum dikonfigurasi (periksa env NEXT_PUBLIC_FIREBASE_*).");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    setLoading(true);
    try {
      // Login cukup berbekal sesi Firebase yang valid. Di aplikasi ini
      // hanya akun admin yang bisa punya sesi (akun dibuat manual di
      // Console, tidak ada registrasi publik); pengecekan email admin
      // yang mengikat dilakukan di server (/api/admin/*) dan rules.
      await signInWithEmailAndPassword(auth, cleanEmail, password);

      router.push("/admin");
      router.refresh();
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      setError(errorMessage(code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F6EEE8] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-white border border-[#E8C4C4]/70 rounded-3xl shadow-sm p-8">
        <p className="text-center text-3xl text-[#6E3447]">✿</p>
        <h1 className="text-2xl font-bold text-center mt-3">Login Admin</h1>
        <p className="text-sm text-[#8A5A68] text-center mt-2">
          Khusus admin. Pengunjung web tidak perlu login.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold tracking-wide text-[#8A5A68] uppercase mb-2"
            >
              Email admin
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A5A68]"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email akun admin"
                className="w-full bg-[#F6EEE8] border border-[#E8C4C4]/70 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#6E3447] transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold tracking-wide text-[#8A5A68] uppercase mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A5A68]"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password akun admin"
                className="w-full bg-[#F6EEE8] border border-[#E8C4C4]/70 rounded-xl py-3 pl-11 pr-12 text-sm outline-none focus:border-[#6E3447] transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A5A68] hover:text-[#8A5A68]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-[#6E3447] bg-[#E8C4C4]/30 border border-[#E8C4C4]/70 rounded-xl px-4 py-3"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6E3447] hover:bg-[#3E1B28] disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition"
          >
            {loading ? "Memeriksa..." : "Login ke Dashboard"}
          </button>
        </form>

        <p className="text-xs text-[#8A5A68] text-center mt-6 leading-relaxed">
          Belum punya akun admin? Akun hanya dibuat oleh pemilik web di
          Firebase Console — pendaftaran publik tidak tersedia.
        </p>
      </div>
    </main>
  );
}
