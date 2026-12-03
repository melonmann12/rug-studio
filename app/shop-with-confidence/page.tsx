import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { YellowStarburst } from "@/components/ui/Graphics";
import { legalOperatorDisclosure } from "@/lib/config/store";

const points = [
  { title: "Clear product information", body: "The live catalog will explain each rug's available sizes, materials, and care details before checkout. Current product information is development content and needs final verification." },
  { title: "Secure Shopify checkout", body: "A Shopify-hosted checkout is planned. It is not connected yet, and this storefront cannot currently accept payment." },
  { title: "Tracked shipping", body: "When tracking is available after a future order dispatch, the tracking number can help you follow the shipment. The provider and notification process are still being arranged.", href: "/track-order", link: "Track order" },
  { title: "Order and delivery support", body: "For a damaged, incorrect, or delayed delivery, the live support process will explain how to get help. Shipping, return, and remedy details need owner approval before launch.", href: "/shipping-policy", link: "Shipping policy" },
  { title: "Handmade character", body: "Handmade rugs can show small differences in shape, color, pattern alignment, dimensions, and texture. Product-specific descriptions should be used to understand the piece you choose." },
];

export default function ConfidencePage() {
  return <><SiteHeader /><main className="flex-1">
    <section className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-section-sm md:py-section-md">
      <p className="font-mono text-mono-sm uppercase mb-3">Shopping with care</p>
      <div className="flex items-start gap-5"><h1 className="font-headline text-display-lg uppercase max-w-3xl">First time shopping with RUG STUDIO?</h1><YellowStarburst className="hidden sm:block w-10 h-10 text-butter-yellow shrink-0" /></div>
      <p className="font-body text-body-lg max-w-2xl mt-5">Good shopping starts with honest details. We are preparing clear product information, order handling, customer support, and policies for the live store. This page distinguishes what is available now from what is planned.</p>
      <div className="mt-section-md grid md:grid-cols-2 gap-x-10 gap-y-8">{points.map((point) => <section key={point.title} className="border-t border-soft-black pt-4"><h2 className="font-headline text-headline-lg uppercase">{point.title}</h2><p className="font-body text-body-lg mt-3">{point.body}</p>{point.href && <Link href={point.href} className="inline-block mt-4 font-body text-label-lg uppercase underline underline-offset-4">{point.link}</Link>}</section>)}
        <section className="border-t border-soft-black pt-4"><h2 className="font-headline text-headline-lg uppercase">Registered US business</h2><p className="font-body text-body-lg mt-3">{legalOperatorDisclosure() ?? "The legal operator for RUG STUDIO will be disclosed after owner confirmation."}</p></section>
      </div>
      <div className="mt-section-md border-t border-soft-black pt-5 flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-headline text-headline-lg uppercase">Need help?</h2><p className="font-body text-body-md mt-2">Questions about a rug or future order? We are here to point you in the right direction.</p></div><Link href="/contact" className="bg-soft-black text-warm-cream px-5 py-3 font-body text-label-lg uppercase">Contact us</Link></div>
      <p className="font-mono text-mono-sm mt-5">Development preview: support forms and checkout are not connected.</p>
    </section>
  </main><SiteFooter /></>;
}
