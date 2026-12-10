import { revalidatePath } from "next/cache";
import { verifyAdminRequest, adminErrorResponse } from "@/lib/server/admin-auth";
import {
  isSheetConfigured,
  parseProductInput,
  sheetCreateProduct,
  sheetListProducts,
} from "@/lib/server/sheet";


function sheetNotReady() {
  return Response.json(
    { error: "Google Sheet belum dikonfigurasi di server (GOOGLE_SHEET_*)." },
    { status: 502 },
  );
}

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return adminErrorResponse(auth);
  if (!isSheetConfigured) return sheetNotReady();

  try {
    const products = await sheetListProducts();
    return Response.json({ products });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal membaca Google Sheet." },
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
    input = parseProductInput(await request.json());
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Body tidak valid." },
      { status: 400 },
    );
  }

  try {
    const product = await sheetCreateProduct(input);
    revalidatePath("/");
    return Response.json({ product }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Gagal menambah produk." },
      { status: 502 },
    );
  }
}
