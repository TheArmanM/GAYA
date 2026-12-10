import { revalidatePath } from "next/cache";
import { verifyAdminRequest, adminErrorResponse } from "@/lib/server/admin-auth";
import {
  isSheetConfigured,
  parseBundleInput,
  sheetCreateBundle,
  sheetListBundles,
} from "@/lib/server/sheet";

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

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) return sheetNotReady();

  try {
    const bundles = await sheetListBundles();
    return Response.json({ bundles });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal membaca bundel." },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) return sheetNotReady();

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
    const bundle = await sheetCreateBundle(input);
    revalidateBundlePages();
    return Response.json({ bundle }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal menambah bundel." },
      { status: 502 },
    );
  }
}
