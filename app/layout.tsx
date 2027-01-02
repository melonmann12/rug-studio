import type { Metadata } from "next";
import { Suspense } from "react";
import { Archivo_Black, Inter, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { ShopifyCartHydration } from "@/components/layout/ShopifyCartHydration";
import { ShopHydration } from "@/components/layout/ShopHydration";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { isShopifyMode } from "@/lib/commerce/mode";
import { MetaTracking } from "@/components/analytics/MetaTracking";
import { GA4Tracking } from "@/components/analytics/GA4Tracking";

const archivo = Archivo_Black({ variable: "--font-archivo", subsets: ["latin"], weight: "400", display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const sourceCode = Source_Code_Pro({ variable: "--font-source-code", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sooshii.com"),
  title: "SOOSHII — Handmade Rugs for Expressive Rooms",
  description: "Independent hand-tufted rugs for expressive rooms and people who refuse boring floors.",
  icons: { icon: { url: "/icon-192.png", type: "image/png", sizes: "192x192" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${inter.variable} ${sourceCode.variable} h-full scroll-smooth antialiased`}>
    <body className="min-h-full flex flex-col bg-white text-ink-black font-body selection:bg-acid-lime selection:text-ink-black overflow-x-hidden">
      {isShopifyMode ? <ShopifyCartHydration /> : <ShopHydration />}{children}<CartDrawer />{isShopifyMode && <Suspense fallback={null}><MetaTracking /><GA4Tracking /></Suspense>}
    </body>
  </html>;
}
