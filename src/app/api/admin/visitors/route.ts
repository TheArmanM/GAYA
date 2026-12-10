import { verifyAdminRequest, adminErrorResponse } from "@/lib/server/admin-auth";
import { isSheetConfigured, sheetVisitorsSummary } from "@/lib/server/sheet";


export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) {
    return Response.json(
      { error: "Google Sheet belum dikonfigurasi di server (GOOGLE_SHEET_*)." },
      { status: 502 },
    );
  }

  try {
    const visitors = await sheetVisitorsSummary();
    return Response.json({ visitors });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal membaca data pengunjung." },
      { status: 502 },
    );
  }
}
