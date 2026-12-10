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
      <div className="bg-white rounded-3xl shadow-sm border border-[#f5ece5] grid grid-cols-2 lg:grid-cols-4 gap-5 p-6 lg:p-8">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div key={feature.title} className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 bg-[#fff0eb] rounded-full flex items-center justify-center text-[#d95853]">
                <Icon size={22} />
              </div>

              <div>
                <h3 className="font-bold text-sm">
                  {feature.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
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
