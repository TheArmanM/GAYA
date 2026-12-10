import {
  ShieldCheck,
  Truck,
  RefreshCcw,
  Award,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Premium Quality",
    description: "Handpicked products for you",
  },
  {
    icon: Truck,
    title: "Easy Shopping",
    description: "Shop from trusted marketplaces",
  },
  {
    icon: RefreshCcw,
    title: "Easy Returns",
    description: "Follow marketplace return policies",
  },
  {
    icon: Award,
    title: "Best Selection",
    description: "Stylish looks, best choices",
  },
];

export default function Features() {
  return (
    <section className="max-w-7xl mx-auto px-5 lg:px-8">
      <div className="bg-white rounded-3xl shadow-sm border border-[#E8C4C4]/60 grid grid-cols-2 lg:grid-cols-4 gap-5 p-6 lg:p-8">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div key={feature.title} className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 bg-[#FBF6F2] rounded-full flex items-center justify-center text-[#6E3447]">
                <Icon size={22} />
              </div>

              <div>
                <h3 className="font-bold text-sm">
                  {feature.title}
                </h3>
                <p className="text-xs text-[#8A5A68] mt-1 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
