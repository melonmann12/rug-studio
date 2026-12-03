import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  Spline_Sans_Mono,
} from "next/font/google";
import "./globals.css";
import { ShopHydration } from "@/components/layout/ShopHydration";
import { CartDrawer } from "@/components/cart/CartDrawer";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "rug studio. — Handmade Objects for Happy Spaces",
  description:
    "Playful, artistic handmade tufted wool rugs designed to make everyday spaces a little more extraordinary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${splineSansMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-warm-cream text-soft-black font-body selection:bg-lavender selection:text-soft-black overflow-x-hidden">
        <ShopHydration />
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
