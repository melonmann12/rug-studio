import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TrackOrderForm } from "@/components/forms/TrackOrderForm";

export default function TrackOrderPage() {
  return <><SiteHeader /><main className="flex-1 max-w-[1440px] w-full mx-auto px-gutter-lg md:px-page-margin py-9 md:py-14">
    <section className="max-w-xl mx-auto text-center"><p className="font-mono text-mono-sm uppercase">ORDER STATUS</p><h1 className="font-headline text-display-lg uppercase mt-4">Good things are on the way.</h1><h2 className="font-headline text-headline-lg uppercase mt-8">Track your order</h2><p className="font-body text-body-lg mt-3">Enter the tracking number from your shipping confirmation email to follow your rug&apos;s journey home.</p><div className="text-left"><TrackOrderForm /></div><p className="font-body text-body-md text-light-on-surface-variant mt-5">Tracking updates are provided by 17TRACK. A number may not show results until the carrier scans your package.</p><p className="font-body text-body-md mt-5">Need a hand? <a href="mailto:hello@sooshii.com" className="underline underline-offset-4">hello@sooshii.com</a>.</p></section>
  </main><SiteFooter /></>;
}

export const metadata = { robots: { index: false, follow: false } };
