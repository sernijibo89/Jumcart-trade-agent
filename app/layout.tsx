import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Jumcart Trade — Paperwork checked before you file.",
  description:
    "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
  openGraph: {
    title: "Jumcart Trade — Paperwork checked before you file.",
    description:
      "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
    type: "website",
    siteName: "Jumcart Trade",
    images: [
      {
        url: "https://dl.dropboxusercontent.com/scl/fi/oodo5j66rj9x23gfyyavu/jumcart-trade-og-image.jpg?rlkey=3bm0te8ur09melwraccv7tm5j",
        width: 1200,
        height: 630,
        alt: "Jumcart Trade — Paperwork, checked.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jumcart Trade — Paperwork checked before you file.",
    description:
      "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. Five corridors live across Africa.",
    images: [
      "https://dl.dropboxusercontent.com/scl/fi/oodo5j66rj9x23gfyyavu/jumcart-trade-og-image.jpg?rlkey=3bm0te8ur09melwraccv7tm5j",
    ],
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('jt-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
      <script src="https://cdn.databuddy.cc/databuddy.js" data-client-id="1b918d0e-9974-4055-bacb-e18ec235d7be" data-track-outgoing-links="true" data-track-web-vitals="true" data-track-errors="true" crossOrigin="anonymous" async /> </head>
      <body className="flex min-h-screen flex-col">
        <AnnouncementBanner />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
