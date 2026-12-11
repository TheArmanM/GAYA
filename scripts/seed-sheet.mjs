/**
 * Seed Google Sheet (tab Products) dari data statis src/data/products.ts
 * lewat Apps Script Web App.
 *
 * Prasyarat:
 * 1. Google Sheet dibuat, Code.gs dari folder apps-script/ ditempel ke
 *    Extensions > Apps Script, setupSheets() dijalankan sekali.
 * 2. Script Properties SHEET_TOKEN diisi, Web App ter-deploy (/exec).
 * 3. .env.local terisi GOOGLE_SHEET_WEBAPP_URL & GOOGLE_SHEET_TOKEN.
 *
 * Jalankan: npm run seed:sheet
 */
import { readFileSync } from "node:fs";
import { products } from "../src/data/products.ts";

function loadEnvLocal() {
  const env = {};
  try {
    for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    // abaikan, pakai process.env
  }
  return { ...env, ...process.env };
}

const env = loadEnvLocal();
const url = env.GOOGLE_SHEET_WEBAPP_URL;
const token = env.GOOGLE_SHEET_TOKEN;

if (!url || !token) {
  console.error(
    "GOOGLE_SHEET_WEBAPP_URL / GOOGLE_SHEET_TOKEN belum diisi di .env.local.\n" +
      "Buat Sheet, tempel apps-script/Code.gs, jalankan setupSheets(), " +
      "atur Script Property SHEET_TOKEN, deploy Web App, lalu isi env.",
  );
  process.exit(1);
}

async function sheetAction(action, params = {}) {
  const qs = new URLSearchParams({ action, token, ...params });
  const res = await fetch(`${url}?${qs.toString()}`);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data;
}

let created = 0;
for (const product of products) {
  const { id, marketplace, tags, ...rest } = product;
  try {
    await sheetAction("create", {
      id,
      ...rest,
      images: JSON.stringify(product.images ?? [product.image]),
      price: String(rest.price),
      originalPrice: rest.originalPrice == null ? "" : String(rest.originalPrice),
      badge: JSON.stringify(Array.isArray(tags) ? tags : []),
    });
    created += 1;
    console.log(`products/${id}: ${product.name} (${product.destination})`);
  } catch (error) {
    console.error(`products/${id} gagal: ${error.message}`);
    process.exitCode = 1;
  }
}

console.log(`Seed Sheet selesai: ${created}/${products.length} produk.`);
