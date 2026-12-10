"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

// Href anchor memakai path absolut ("/#products") agar tetap bekerja
// dari halaman lain (/tentang-kami, /blog), bukan hanya di homepage.
const navigation = [
  { name: "Home", href: "/#home" },
  { name: "Shop", href: "/#products" },
  { name: "GAYA Kita", href: "/style-your-outfit" },
  { name: "Tentang Kami", href: "/tentang-kami" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  function isActive(href: string): boolean {
    if (href === "/#home") return pathname === "/";
    if (href === "/tentang-kami") return pathname === "/tentang-kami";
    if (href === "/blog") return pathname.startsWith("/blog");
    if (href === "/style-your-outfit") return pathname.startsWith("/style-your-outfit");
    return false;
  }

  return (
    <header className="sticky top-0 z-50 bg-[#F6EEE8]/95 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between">

        <Link href="/#home" aria-label="GAYA — Beranda" className="flex items-center shrink-0">
          <BrandLogo variant="utama" className="h-12 w-auto sm:h-14" />
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition-colors hover:text-[#6E3447] ${
                  active
                    ? "text-[#6E3447] border-b-2 border-[#6E3447] pb-2"
                    : "text-[#3E1B28]"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#3E1B28] transition hover:bg-[#E8C4C4]/40 lg:hidden"
          aria-label="Buka menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#E8C4C4]/60 bg-[#F6EEE8] px-6 py-4">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block py-3 text-sm font-medium"
            >
              {item.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
