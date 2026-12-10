import { verifyAdminRequest, adminErrorResponse } from "@/lib/server/admin-auth";
import { isSheetConfigured, sheetUploadImage } from "@/lib/server/sheet";

// Upload gambar produk ke Google Drive lewat Apps Script (doPost).
// Body JSON: { name, mimeType, dataBase64 } (base64 tanpa prefix data:).
// Batas: ~4MB base64 (±3MB biner) — client mengompres gambar sebelum kirim.
const MAX_BASE64_LENGTH = 4_500_000;

export async function POST(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) {
    return Response.json(
      { error: "Google Sheet belum dikonfigurasi di server (GOOGLE_SHEET_*)." },
      { status: 502 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const b = (body ?? {}) as Record<string, unknown>;
  const name = String(b.name ?? "image.jpg").trim() || "image.jpg";
  const mimeType = String(b.mimeType ?? "image/jpeg").trim() || "image/jpeg";
  const dataBase64 = String(b.dataBase64 ?? "").trim();

  if (!dataBase64) {
    return Response.json({ error: "dataBase64 wajib diisi." }, { status: 400 });
  }
  if (!mimeType.startsWith("image/")) {
    return Response.json({ error: "Hanya file gambar yang diizinkan." }, { status: 400 });
  }
  if (dataBase64.length > MAX_BASE64_LENGTH) {
    return Response.json(
      { error: "Gambar terlalu besar (maks ±3MB setelah kompresi)." },
      { status: 413 },
    );
  }

  try {
    const { url, fileId } = await sheetUploadImage({ name, mimeType, dataBase64 });
    return Response.json({ url, fileId });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal upload gambar ke Google Drive." },
      { status: 502 },
    );
  }
}
