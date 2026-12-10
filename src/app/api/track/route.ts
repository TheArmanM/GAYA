import { isSheetConfigured, sheetTrackVisitor } from "@/lib/server/sheet";

// Pencatat kunjungan unik per browser per hari (Sheet tab Pengunjung).
// Publik, tapi hanya menerima visitorId anonim + path — tanpa data pribadi.
export async function POST(request: Request) {
  let visitorId = "";
  let path = "/";
  try {
    const body = (await request.json()) as Record<string, unknown>;
    visitorId = String(body.visitorId ?? "").trim();
    path = String(body.path ?? "/").trim().slice(0, 200);
  } catch {
    return Response.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!visitorId || visitorId.length > 100) {
    return Response.json({ error: "visitorId tidak valid." }, { status: 400 });
  }
  if (!path.startsWith("/")) path = `/${path}`;

  if (!isSheetConfigured) {
    return Response.json({ ok: true, skipped: true });
  }

  try {
    await sheetTrackVisitor(visitorId, path);
    return Response.json({ ok: true });
  } catch {
    // Tracker tidak boleh mengganggu pengunjung — gagal diam-diam.
    return Response.json({ ok: true, skipped: true });
  }
}
