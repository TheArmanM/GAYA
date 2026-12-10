import type { Metadata } from "next";
import "./globals.css";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";
import VisitorTracker from "@/components/VisitorTracker";

export const metadata: Metadata = {
  title: {
    default: "GAYA | Wear Your Confidence",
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
    <html lang="id">
      <body>
        <FirebaseAnalytics />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
