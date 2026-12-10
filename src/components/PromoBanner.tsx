import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function PromoBanner() {
  return (
    <section id="gaya-kita" className="max-w-7xl mx-auto px-5 lg:px-8 py-6 sm:py-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#6E3447] to-[#3E1B28] min-h-[230px] flex items-center">

        <div className="absolute right-0 top-0 w-1/2 h-full opacity-30">
          <img
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1000"
            alt="Fashion collection"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 p-7 sm:p-12 max-w-xl text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-xs font-semibold mb-4">
            <Sparkles size={14} />
            GAYA KITA
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold font-serif">
            Special Collection
          </h2>

          <p className="mt-3 text-sm text-white/90">
            Kerudung, pakaian, sampai sepatu — kami padukan jadi satu gaya
            utuh. Harga dan promo mengikuti marketplace masing-masing.
          </p>

          <Link
            href="/style-your-outfit"
            className="inline-flex items-center gap-3 bg-white text-[#6E3447] rounded-xl px-6 py-3 mt-6 text-sm font-bold hover:bg-[#FBF6F2] transition"
          >
            Lihat Style Your Outfit
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
