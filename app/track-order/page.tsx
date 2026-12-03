import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TrackOrderForm } from "@/components/forms/TrackOrderForm";
import { PinkFlower } from "@/components/ui/Graphics";

export default function TrackOrderPage() {
  return <><SiteHeader /><main className="flex-1 max-w-[1120px] w-full mx-auto px-gutter-lg md:px-page-margin py-section-md">
    <section className="max-w-xl mx-auto text-center"><p className="font-mono text-mono-sm uppercase">ORDER STATUS</p><PinkFlower className="w-10 h-10 text-bubblegum-pink mx-auto mt-5" /><h1 className="font-headline text-display-lg uppercase mt-4">Good things are on the way.</h1><h2 className="font-headline text-headline-lg uppercase mt-8">Track your order</h2><p className="font-body text-body-lg mt-3">Enter your tracking number to follow your rug&apos;s journey home.</p><div className="text-left"><TrackOrderForm /></div><p className="font-body text-body-md text-light-on-surface-variant mt-5">You can find your tracking number in your shipping confirmation email once live orders and notifications are available.</p><p className="font-body text-body-md mt-5">Need a hand? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.</p></section>
  </main><SiteFooter /></>;
}
