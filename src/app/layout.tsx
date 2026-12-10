import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";
import VisitorTracker from "@/components/VisitorTracker";

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--jost",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--cormorant",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GAYA | Style & Beauty",
    template: "%s | GAYA",
  },
  description:
    "Discover your everyday style. Temukan koleksi fashion dan produk pilihan dari berbagai marketplace melalui GAYA.",
  keywords: [
    "GAYA",
    "fashion wanita",
    "affiliate fashion",
    "produk fashion",
    "fashion online",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jost.variable} ${cormorant.variable}`}>
      <body>
        <FirebaseAnalytics />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
