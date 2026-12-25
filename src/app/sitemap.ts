import type { MetadataRoute } from "next";
import { getAllArticleMetas } from "@/lib/blog";
import { getSiteProducts } from "@/lib/server/sheet";
import { productPath, productSlugs } from "@/lib/product-slug";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gayaaffiliatestore.vercel.app";
  const articles = getAllArticleMetas();
  const products = await getSiteProducts();
  const slugs = productSlugs(products);

  // lastModified hanya diisi dari tanggal perubahan asli (artikel blog).
  // Produk/halaman statis tidak punya tanggal perubahan yang tercatat,
  // jadi lastModified dihilangkan daripada memalsukan kesegaran dengan
  // waktu akses sitemap.
  const latestArticle = articles
    .map((a) => new Date(a.date))
    .filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return [
    {
      url: `${base}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/tentang-kami`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/blog`,
      ...(latestArticle ? { lastModified: latestArticle } : {}),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/style-your-outfit`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...products.map((product) => ({
      url: `${base}${productPath(slugs.get(product.id) as string)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...articles.map((a) => ({
      url: `${base}/blog/${a.slug}`,
      lastModified: new Date(a.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
