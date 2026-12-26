import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CineVault — Movie, Web Series, TV & Anime Tracker",
  description:
    "Your personal digital watchlist and entertainment tracker synced seamlessly across Android and Windows.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CineVault",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
