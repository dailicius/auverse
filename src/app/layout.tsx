import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AUverse — Bikin cerita AU, hidup seperti chat asli",
    template: "%s · AUverse",
  },
  description:
    "Ubah ide jadi AU lengkap: judul, alur, karakter, ending, chat WhatsApp, timeline Twitter, dan gambar sampul. Didukung Gemini AI.",
  applicationName: "AUverse",
  manifest: "/manifest.webmanifest",
  keywords: [
    "AU",
    "alternate universe",
    "fanfiction",
    "chat WhatsApp",
    "timeline Twitter",
    "Gemini AI",
    "cerita",
  ],
  authors: [{ name: "AUverse" }],
  openGraph: {
    title: "AUverse — Bikin cerita AU, hidup seperti chat asli",
    description:
      "Judul, alur, karakter, chat WA, timeline Twitter, ending, dan sampul — semuanya digenerate Gemini AI.",
    url: "/",
    siteName: "AUverse",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "AUverse" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AUverse — cerita AU yang hidup",
    description:
      "Bikin AU dengan tampilan chat WhatsApp & timeline Twitter. Digenerate Gemini AI.",
    images: ["/og.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#06080f",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh bg-night text-cream antialiased">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
