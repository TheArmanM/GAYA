// Slug halaman detail produk (/produk/<slug>), aman dipakai client & server.
// Slug dibuat dari nama produk; tabrakan nama ditangani dengan akhiran -2, -3, …
// berdasarkan urutan produk di etalase, jadi URL stabil selama urutan data sama.

export function slugifyProductName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= 80) return slug;
  const cut = slug.slice(0, 80);
  const lastDash = cut.lastIndexOf("-");
  return (lastDash > 40 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, "");
}

/** Peta id produk -> slug unik untuk seluruh daftar produk. */
export function productSlugs(
  products: { id: string; name: string }[],
): Map<string, string> {
  const used = new Map<string, number>();
  const result = new Map<string, string>();
  products.forEach((product, index) => {
    const base =
      slugifyProductName(product.name) ||
      `produk-${slugifyProductName(product.id) || index + 1}`;
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    result.set(product.id, count === 1 ? base : `${base}-${count}`);
  });
  return result;
}

export function productPath(slug: string): string {
  return `/produk/${slug}`;
}
