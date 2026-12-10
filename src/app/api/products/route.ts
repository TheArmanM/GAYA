import { getSiteProducts } from "@/lib/server/sheet";


// Produk publik untuk etalase: Google Sheet (cache), fallback statis.
export async function GET() {
  const products = await getSiteProducts();
  return Response.json({ products });
}
