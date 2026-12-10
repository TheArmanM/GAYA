// Helper URL gambar untuk etalase.
// Gambar produk dari Google Drive disimpan sebagai
// https://lh3.googleusercontent.com/d/<fileId> — layanan lh3 menerima
// suffix ukuran "=w<px>" untuk thumbnail yang lebih ringan.
// URL non-Drive (Unsplash, Firebase Storage lama, dll) dibiarkan apa adanya.
export function sizedImageUrl(url: string, width: number): string {
  if (!url) return url;
  if (/^https:\/\/lh3\.googleusercontent\.com\/d\//.test(url) && !/(?:^|=)w\d+(?:-[a-z0-9]+)?$/i.test(url)) {
    return `${url}=w${width}`;
  }
  return url;
}
