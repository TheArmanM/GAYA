import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import type { Analytics } from "firebase/analytics";

// Nilai diambil dari Firebase Console > Project settings > Your apps > Web app.
// Isi di .env.local (lihat .env.example); jangan hardcode di file ini.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

const app: FirebaseApp | undefined = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : undefined;

export const firebaseApp = app;
export const db: Firestore | undefined = app ? getFirestore(app) : undefined;
// Auth HANYA untuk admin (seed/kelola data). Web ini etalase publik:
// pengunjung tidak login dan tidak bisa daftar akun. Jangan tambahkan
// sign-up UI / createUserWithEmailAndPassword di aplikasi — akun admin
// dibuat manual di Firebase Console > Authentication > Users.
export const auth: Auth | undefined = app ? getAuth(app) : undefined;
export const storage: FirebaseStorage | undefined = app
  ? getStorage(app)
  : undefined;

let analyticsPromise: Promise<Analytics | null> | undefined;

/**
 * Analytics hanya boleh berjalan di browser.
 * Dipanggil lazy dari client component (mis. useEffect) — jangan
 * dipanggil saat module dimuat / di server, karena getAnalytics()
 * akan gagal di lingkungan non-browser.
 */
export function getFirebaseAnalytics(): Promise<Analytics | null> {
  analyticsPromise ??= (async () => {
    if (typeof window === "undefined" || !app || !firebaseConfig.measurementId) {
      return null;
    }
    try {
      const { getAnalytics, isSupported } = await import("firebase/analytics");
      if (!(await isSupported())) return null;
      return getAnalytics(app);
    } catch {
      return null;
    }
  })();
  return analyticsPromise;
}
