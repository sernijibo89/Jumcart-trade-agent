import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jumcart Trade — Good goods. Stuck at the border?",
  description:
    "Jumcart Trade checks export paperwork for African SMEs. Paste your invoice and packing list, get a plain-word report, and file with your broker. First corridor: Nigeria to Ghana.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
