import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/site.config";
import { Toaster } from "@/components/site/Toast";
import "./globals.css";

const silkscreen = localFont({
  src: "../../assets/fonts/silkscreen-400-latin.woff2",
  variable: "--font-silkscreen",
  weight: "400",
  display: "swap",
  preload: true,
});
const atkinson = localFont({
  src: [
    { path: "../../assets/fonts/atkinson-hyperlegible-400-latin.woff2", weight: "400" },
    { path: "../../assets/fonts/atkinson-hyperlegible-700-latin.woff2", weight: "700" },
    { path: "../../assets/fonts/atkinson-hyperlegible-400-latin-ext.woff2", weight: "400" },
    { path: "../../assets/fonts/atkinson-hyperlegible-700-latin-ext.woff2", weight: "700" },
  ],
  variable: "--font-atkinson",
  display: "swap",
});

const title = `${siteConfig.brand} · ₹10,000 cash prize · ${siteConfig.capacity} spots only`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title,
  description: title,
  openGraph: {
    title,
    description: `${siteConfig.eventName}. Claim one of ${siteConfig.capacity} spots and play for ₹10,000.`,
    type: "website",
    siteName: siteConfig.brand,
  },
  twitter: { card: "summary_large_image", title },
  icons: {
    icon: [
      { url: "/sprites/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/sprites/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/sprites/icon-180.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#7EC8F2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${silkscreen.variable} ${atkinson.variable}`}>
      <body>
        {children}
        <Toaster />
        <div className="wipe" id="wipe" aria-hidden="true" />
      </body>
    </html>
  );
}
