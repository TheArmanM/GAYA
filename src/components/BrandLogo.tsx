/* eslint-disable @next/next/no-img-element */
// Logo brand GAYA dari file asli di public/logo/ (diunduh dari Drive brand):
// - utama: wordmark "Gaya" + kilau emas + tagline STYLE & BEAUTY (latar krem)
// - monogram: huruf G dalam bingkai arch (latar krem)
// - terbalik: versi untuk latar gelap wine

export type BrandLogoVariant = "utama" | "monogram" | "terbalik";

const SRC: Record<BrandLogoVariant, string> = {
  utama: "/logo/gaya-logo-utama.svg",
  monogram: "/logo/gaya-logo-monogram.svg",
  terbalik: "/logo/gaya-logo-terbalik.svg",
};

type Props = {
  variant?: BrandLogoVariant;
  className?: string;
  alt?: string;
};

export default function BrandLogo({
  variant = "utama",
  className = "h-auto w-56",
  alt = "GAYA — Style & Beauty",
}: Props) {
  return (
    <img
      src={SRC[variant]}
      alt={alt}
      width={1200}
      height={840}
      className={className}
    />
  );
}
