import fs from "node:fs";
import path from "node:path";

// Konten blog disimpan sebagai file markdown dengan frontmatter di
// content/blog/*.md. Parser di file ini sengaja kecil (tanpa library baru):
// mendukung heading ##/###, paragraf, daftar "- ", **bold**, *italic*,
// dan token {{produk}} untuk menyisipkan kartu produk afiliasi.

export type BlogArticleMeta = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // yyyy-mm-dd
  category: string;
  cover: string;
  coverAlt: string;
  readingTime: string;
  author: string;
  featured?: boolean;
  // Produk afiliasi contoh (opsional, dari frontmatter artikel)
  productName?: string;
  productPrice?: string;
  productImage?: string;
  productUrl?: string;
};

export type ArticleBlock =
  | { type: "html"; html: string }
  | { type: "affiliate" };

export type BlogArticle = BlogArticleMeta & { blocks: ArticleBlock[] };

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export const BLOG_CATEGORIES = [
  "Semua",
  "Make Up",
  "Fashion",
  "Tips Gaya",
  "Review",
] as const;

function parseFrontmatter(raw: string): {
  data: Record<string, string>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    data[kv[1]] = v;
  }
  return { data, body: match[2] };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineMd(s: string): string {
  return escapeHtml(s)
    .replace(
      /\[([^\]]+)\]\((\/[^)\s]+)\)/g,
      '<a href="$2" class="font-medium text-gaya-wine underline decoration-gaya-blush underline-offset-4 transition hover:decoration-gaya-wine">$1</a>',
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
}

function renderBlocks(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let listBuf: string[] = [];
  const flushList = () => {
    if (listBuf.length) {
      blocks.push({ type: "html", html: `<ul>${listBuf.join("")}</ul>` });
      listBuf = [];
    }
  };

  for (const chunkRaw of body.split(/\n{2,}/)) {
    const chunk = chunkRaw.trim();
    if (!chunk) continue;

    if (chunk === "{{produk}}") {
      flushList();
      blocks.push({ type: "affiliate" });
      continue;
    }

    const lines = chunk
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length > 0 && lines.every((l) => l.startsWith("- "))) {
      for (const l of lines) listBuf.push(`<li>${inlineMd(l.slice(2))}</li>`);
      continue;
    }
    flushList();

    if (chunk.startsWith("## ")) {
      blocks.push({ type: "html", html: `<h2>${inlineMd(chunk.slice(3).trim())}</h2>` });
    } else if (chunk.startsWith("### ")) {
      blocks.push({ type: "html", html: `<h3>${inlineMd(chunk.slice(4).trim())}</h3>` });
    } else {
      blocks.push({
        type: "html",
        html: `<p>${inlineMd(chunk.replace(/\n/g, " "))}</p>`,
      });
    }
  }
  flushList();
  return blocks;
}

function toMeta(data: Record<string, string>, slug: string): BlogArticleMeta {
  return {
    slug,
    title: data.title ?? slug,
    excerpt: data.excerpt ?? "",
    date: data.date ?? "2026-01-01",
    category: data.category ?? "Tips Gaya",
    cover: data.cover ?? "",
    coverAlt: data.coverAlt ?? data.title ?? "",
    readingTime: data.readingTime ?? "4 menit baca",
    author: data.author ?? "Redaksi GAYA",
    featured: data.featured === "true",
    productName: data.productName || undefined,
    productPrice: data.productPrice || undefined,
    productImage: data.productImage || undefined,
    productUrl: data.productUrl || undefined,
  };
}

function readRaw(slug: string): string | null {
  const file = path.join(BLOG_DIR, `${slug}.md`);
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

export function getAllArticleMetas(): BlogArticleMeta[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  const metas = files.map((f) => {
    const slug = f.replace(/\.md$/, "");
    const raw = readRaw(slug) ?? "";
    return toMeta(parseFrontmatter(raw).data, slug);
  });
  return metas.sort((a, b) => b.date.localeCompare(a.date));
}

export function getArticleBySlug(slug: string): BlogArticle | null {
  const raw = readRaw(slug);
  if (!raw) return null;
  const { data, body } = parseFrontmatter(raw);
  return { ...toMeta(data, slug), blocks: renderBlocks(body) };
}

export function getRelatedArticles(article: BlogArticleMeta, count = 3): BlogArticleMeta[] {
  const all = getAllArticleMetas().filter((a) => a.slug !== article.slug);
  const sameCategory = all.filter((a) => a.category === article.category);
  const rest = all.filter((a) => a.category !== article.category);
  return [...sameCategory, ...rest].slice(0, count);
}
