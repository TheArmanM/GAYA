import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";

export default function Hero() {
  return (
    <section id="home" className="overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-6 pb-8 sm:pt-8">
        <div className="grid lg:grid-cols-2 items-center gap-8">

          <div className="relative z-10 py-6 lg:py-8">
            <div className="inline-flex items-center gap-2 bg-[#E8C4C4]/70 text-[#6E3447] px-4 py-2 rounded-full text-xs font-semibold mb-5">
              <Sparkles size={14} />
              NEW COLLECTION
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl xl:text-[72px] leading-[1.08] font-bold text-[#3E1B28]">
              Stylish Looks.
              <br />
              Everyday{" "}
              <span className="text-[#6E3447]">You.</span>
            </h1>

            <p className="text-[#8A5A68] text-base sm:text-lg leading-relaxed max-w-md mt-7">
              Temukan gaya terbaikmu dengan koleksi fashion pilihan.
              Tampil percaya diri, stylish, dan nyaman setiap hari.
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                href="#products"
                className="inline-flex items-center gap-3 bg-[#6E3447] hover:bg-[#3E1B28] text-white px-7 py-4 rounded-xl font-semibold text-sm transition"
              >
                Shop Now
                <ArrowRight size={17} />
              </Link>

              <Link
                href="#categories"
                className="inline-flex items-center gap-3 border border-[#C97B84] hover:bg-[#FBF6F2] px-6 py-4 rounded-xl font-semibold text-sm transition"
              >
                Explore Collections
              </Link>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <div className="flex -space-x-3">
                {[
                  "photo-1534528741775-53994a69daeb",
                  "photo-1524504388940-b1c1722653e1",
                  "photo-1531123897727-8f129e1688ce",
                ].map((photo) => (
                  <img
                    key={photo}
                    src={`https://images.unsplash.com/${photo}?w=80&h=80&fit=crop&crop=faces`}
                    alt="Customer"
                    className="w-10 h-10 rounded-full border-2 border-white object-cover"
                  />
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Loved by Fashion Lovers
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex text-[#B8956A]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={11} fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#8A5A68]">
                    Discover your style
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative min-h-[400px] sm:min-h-[550px] flex items-center justify-center">
            <div className="absolute w-[90%] aspect-square max-w-[530px] rounded-full bg-[#E8C4C4] right-0 top-1/2 -translate-y-1/2" />

            <div className="absolute top-12 right-12 text-white/60 text-6xl font-serif">
              ✿
            </div>

            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&h=1200&fit=crop"
              alt="GAYA Fashion Collection"
              className="relative z-10 w-full h-[500px] sm:h-[580px] object-cover object-top rounded-t-[45%] rounded-b-3xl"
            />

            <div className="absolute z-20 bottom-5 left-0 sm:left-[-20px] bg-white/95 backdrop-blur rounded-2xl shadow-xl p-4 flex items-center gap-3">
              <div className="w-11 h-11 bg-[#E8C4C4]/40 rounded-full flex items-center justify-center text-[#6E3447]">
                <Star fill="currentColor" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Your Style, Your Choice</p>
                <p className="text-xs text-[#8A5A68]">
                  Find your favorite collection
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
