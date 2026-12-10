/**
 * Seed Firestore dari data statis src/data/products.ts.
 * Memakai Web SDK (bukan Admin SDK), jadi harus login sebagai
 * user admin Email/Password yang dibuat di Firebase Console.
 * Script ini hanya sign-in sebagai admin — tidak membuat akun baru.
 * Pengunjung web tidak punya akun: tidak ada registrasi publik.
 *
 * Prasyarat:
 * 1. Authentication > Email/Password aktif, user admin dibuat manual.
 * 2. firestore.rules: email admin sudah diganti & rules ter-deploy
 *    (atau rules sementara mengizinkan write oleh user tersebut).
 * 3. .env.local terisi NEXT_PUBLIC_FIREBASE_* + FIREBASE_SEED_EMAIL
 *    dan FIREBASE_SEED_PASSWORD (lihat .env.example).
 *
 * Jalankan: npm run seed:firebase
 */
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";
import { categories, products } from "../src/data/products.ts";

function loadEnvLocal() {
  const env = {};
  try {
    for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      env[key] = value;
    }
  } catch {
    // .env.local belum ada — nilai env diambil dari process.env
  }
  return { ...env, ...process.env };
}

const env = loadEnvLocal();
const email = env.FIREBASE_SEED_EMAIL;
const password = env.FIREBASE_SEED_PASSWORD;

if (!email) {
  console.error(
    "FIREBASE_SEED_EMAIL belum diisi di .env.local. " +
      "Buat user admin di Firebase Console > Authentication > Users dulu.",
  );
  process.exit(1);
}

if (!password) {
  console.error(
    "FIREBASE_SEED_PASSWORD belum diisi di .env.local. " +
      "Isi password akun admin langsung di file tersebut (jangan lewat chat).",
  );
  process.exit(1);
}

const app = initializeApp({
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

const auth = getAuth(app);
const db = getFirestore(app);

try {
  await signInWithEmailAndPassword(auth, email, password);
  console.log(`Login sebagai ${email}`);

  for (const category of categories) {
    const { id, ...data } = category;
    await setDoc(doc(db, "categories", String(id)), data);
    console.log(`categories/${id}: ${data.name}`);
  }

  for (const product of products) {
    const { id, ...data } = product;
    await setDoc(doc(db, "products", String(id)), data);
    console.log(`products/${id}: ${data.name}`);
  }

  console.log("Seed selesai.");
} catch (error) {
  console.error("Seed gagal:", error?.message ?? error);
  process.exitCode = 1;
} finally {
  await signOut(auth).catch(() => {});
}
