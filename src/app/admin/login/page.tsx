"use client";

// Halaman login admin — sengaja TIDAK ditautkan dari navbar / halaman
// publik mana pun. Hanya bisa diakses dengan mengetik URL-nya langsung.
// Pengunjung web tidak pernah diarahkan ke halaman login.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import BrandLogo from "@/components/BrandLogo";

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

      router.push("/singdue");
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
    <main className="min-h-screen bg-gaya-cream flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-gaya-cream-light border border-gaya-blush/70 rounded-2xl shadow-sm p-8">
        <div className="flex justify-center">
          <BrandLogo variant="monogram" className="h-auto w-20" alt="" />
        </div>
        <h1 className="mt-4 text-center font-cormorant text-3xl font-semibold text-gaya-wine">Login Admin</h1>
        <p className="text-sm text-gaya-text text-center mt-2">
          Khusus admin. Pengunjung web tidak perlu login.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold tracking-wide text-gaya-text uppercase mb-2"
            >
              Email admin
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gaya-text"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email akun admin"
                className="w-full bg-gaya-cream border border-gaya-blush/70 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-gaya-gold transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold tracking-wide text-gaya-text uppercase mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gaya-text"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password akun admin"
                className="w-full bg-gaya-cream border border-gaya-blush/70 rounded-xl py-3 pl-11 pr-12 text-sm outline-none focus:border-gaya-gold transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gaya-text hover:text-gaya-text"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-gaya-wine bg-gaya-blush/30 border border-gaya-blush/70 rounded-xl px-4 py-3"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gaya-wine hover:bg-gaya-wine-dark disabled:opacity-60 text-gaya-cream-light text-sm font-semibold py-3 rounded-full transition"
          >
            {loading ? "Memeriksa..." : "Login ke Dashboard"}
          </button>
        </form>

        <p className="text-xs text-gaya-text text-center mt-6 leading-relaxed">
          Belum punya akun admin? Akun hanya dibuat oleh pemilik web di
          Firebase Console — pendaftaran publik tidak tersedia.
        </p>
      </div>
    </main>
  );
}
