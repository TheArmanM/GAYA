import type { Metadata } from "next";
import "./globals.css";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";
import VisitorTracker from "@/components/VisitorTracker";

export const metadata: Metadata = {
  title: {
    default: "ChicWove | Wear Your Confidence",
    template: "%s | ChicWove",
  },
  description:
    "Discover your everyday style. Temukan koleksi fashion dan produk pilihan dari berbagai marketplace melalui ChicWove.",
  keywords: [
    "ChicWove",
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
