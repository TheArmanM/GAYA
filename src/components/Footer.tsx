import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, Heart } from "lucide-react";
import BrandLogo from "./BrandLogo";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export default async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer id="contact" className="bg-[#E8C4C4]/35 mt-12">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-14 pb-8">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          <div>
            <Link href="/#home" aria-label="GAYA — Beranda">
              <BrandLogo variant="utama" className="h-16 w-auto" />
            </Link>

            <p className="text-sm text-[#8A5A68] mt-4 leading-relaxed max-w-xs">
              Discover your everyday style. Temukan inspirasi
              fashion dan produk pilihan untuk menemani aktivitasmu.
            </p>

            <div className="flex gap-3 mt-5">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="bg-white p-3 rounded-full text-[#6E3447]">
                <InstagramIcon size={18} />
              </a>

              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="bg-white p-3 rounded-full text-[#6E3447]">
                <FacebookIcon size={18} />
              </a>

              <a href="mailto:hello@gaya.com" aria-label="Email" className="bg-white p-3 rounded-full text-[#6E3447]">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Quick Links</h3>
            <div className="flex flex-col gap-3 text-sm text-[#8A5A68]">
              <Link href="/#home">Home</Link>
              <Link href="/#products">Shop</Link>
              <Link href="/style-your-outfit">GAYA Kita</Link>
              <Link href="/#categories">Kategori</Link>
              <Link href="/tentang-kami">Tentang Kami</Link>
              <Link href="/blog">Blog</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Kategori</h3>
            <div className="flex flex-col gap-3 text-sm text-[#8A5A68]">
              <Link href="/#products">Pakaian Wanita</Link>
              <Link href="/#products">Pakaian Pria</Link>
              <Link href="/#products">Sepatu Wanita</Link>
              <Link href="/#products">Tas Wanita</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Stay Connected</h3>
            <p className="text-sm text-[#8A5A68] leading-relaxed">
              Ikuti GAYA untuk mendapatkan inspirasi
              fashion dan informasi koleksi terbaru.
            </p>
          </div>
        </div>

        <div className="border-t border-[#E8C4C4]/70 mt-12 pt-7 flex flex-col sm:flex-row justify-between gap-4 text-xs text-[#8A5A68]">
          <p>© {currentYear} GAYA. All rights reserved.</p>

          <p className="flex items-center gap-1">
            Made with <Heart size={12} className="text-[#6E3447]" fill="currentColor" /> for your style.
          </p>
        </div>

        <p className="text-[11px] text-[#8A5A68] text-center mt-5 leading-relaxed">
          Disclosure: GAYA may earn a commission from qualifying
          purchases made through affiliate links. Prices and availability
          are determined by the respective marketplace.
        </p>
      </div>
    </footer>
  );
}
