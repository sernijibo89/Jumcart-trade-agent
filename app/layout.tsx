import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AnnouncementBanner from "@/components/AnnouncementBanner";

export const metadata: Metadata = {
  title: "Jumcart Trade — Good goods. Stuck at the border?",
  description:
    "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
  openGraph: {
    title: "Jumcart Trade — Good goods. Stuck at the border?",
    description:
      "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
    type: "website",
    siteName: "Jumcart Trade",
  },
  twitter: {
    card: "summary",
    title: "Jumcart Trade — Good goods. Stuck at the border?",
    description:
      "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <AnnouncementBanner />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
