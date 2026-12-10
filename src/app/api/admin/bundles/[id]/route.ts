import { revalidatePath } from "next/cache";
import { verifyAdminRequest, adminErrorResponse } from "@/lib/server/admin-auth";
import {
  isSheetConfigured,
  parseBundleInput,
  sheetDeleteBundle,
  sheetUpdateBundle,
} from "@/lib/server/sheet";

type RouteContext = { params: Promise<{ id: string }> };

function sheetNotReady() {
  return Response.json(
    { error: "Google Sheet belum dikonfigurasi di server (GOOGLE_SHEET_*)." },
    { status: 502 },
  );
}

function revalidateBundlePages() {
  revalidatePath("/style-your-outfit");
  revalidatePath("/");
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) return sheetNotReady();

  const { id } = await params;
  let input;
  try {
    input = parseBundleInput(await request.json());
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Body tidak valid." },
      { status: 400 },
    );
  }

  try {
    const bundle = await sheetUpdateBundle(id, input);
    revalidateBundlePages();
    return Response.json({ bundle });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal mengubah bundel." },
      { status: 502 },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) return sheetNotReady();

  const { id } = await params;
  try {
    await sheetDeleteBundle(id);
    revalidateBundlePages();
    return Response.json({ ok: true, deletedId: id });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal menghapus bundel." },
      { status: 502 },
    );
  }
}
