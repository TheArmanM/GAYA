"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

// Href anchor memakai path absolut ("/#products") agar tetap bekerja
// dari halaman lain (/tentang-kami, /blog), bukan hanya di homepage.
const navigation = [
  { name: "Home", href: "/#home" },
  { name: "Shop", href: "/#products" },
  { name: "Deals", href: "/#deals" },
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
    return false;
  }

  return (
    <header className="sticky top-0 z-50 bg-[#fffaf5]/95 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between">

        <Link href="/#home" className="flex items-center gap-2">
          <span className="text-3xl text-[#d76e6b]">✿</span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              GA<span className="text-[#d76e6b]">YA</span>
            </h1>
            <p className="text-[10px] tracking-wide text-gray-500">
              Wear Your Confidence
            </p>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition-colors hover:text-[#dc5955] ${
                  active
                    ? "text-[#c94f4d] border-b-2 border-[#c94f4d] pb-2"
                    : "text-[#292522]"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <Link href="/#products" aria-label="Cari produk">
            <Search size={21} strokeWidth={1.7} />
          </Link>

          <Link href="/tentang-kami" aria-label="Tentang kami">
            <UserRound size={21} strokeWidth={1.7} />
          </Link>

          <Link href="/#products" className="relative" aria-label="Produk pilihan">
            <ShoppingBag size={22} strokeWidth={1.7} />
            <span className="absolute -top-2 -right-2 bg-[#e6504b] text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
              0
            </span>
          </Link>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden"
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#f0e5de] bg-[#fffaf5] px-6 py-4">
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
