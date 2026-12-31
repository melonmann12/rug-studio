import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { legalOperatorDisclosure } from "@/lib/config/store";

const points = [
  { title: "Clear product information", body: "Each product page shows the available options and details for that rug. Review your selection and price before adding it to your bag." },
  { title: "Secure Shopify checkout", body: "Your bag proceeds to Shopify-hosted checkout, where you can review payment, shipping, and order totals before paying." },
  { title: "Tracked shipping", body: "Use the tracking number from your shipping confirmation email on our Track Order page to see available carrier updates through 17TRACK.", href: "/track-order", link: "Track order" },
  { title: "Order and delivery support", body: "Rugs are made and dispatched from Vietnam. Production takes 7–14 calendar days; estimated shipping time is 7–10 days after production, excluding Sundays. GKE Logistics handles international shipping. For a quality or order problem, send your order details, a description, and reasonable photographs so we can review it.", href: "/shipping-policy", link: "Shipping policy" },
  { title: "Handmade character", body: "Handmade rugs can show minor differences in shape, color, pattern alignment, dimensions, and texture. Those variations do not excuse poor quality or limit your mandatory consumer rights." },
];

export default function ConfidencePage() {
  return <><SiteHeader /><main className="flex-1">
    <section className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-9 md:py-14">
      <p className="font-mono text-mono-sm uppercase mb-3">Shopping with care</p>
      <div className="flex items-start gap-5"><h1 className="font-headline text-display-lg uppercase max-w-3xl">First time shopping with SOOSHII?</h1></div>
      <p className="font-body text-body-lg max-w-2xl mt-5">Good shopping starts with honest details. Explore the rugs, review the delivery and return policies, and contact us whenever you need help choosing a piece or checking an order.</p>
      <div className="mt-section-md grid md:grid-cols-2 gap-x-10 gap-y-8">{points.map((point) => <section key={point.title} className="border-t border-ink-black pt-4"><h2 className="font-headline text-headline-lg uppercase">{point.title}</h2><p className="font-body text-body-lg mt-3">{point.body}</p>{point.href && <Link href={point.href} className="inline-block mt-4 font-body text-label-lg uppercase underline underline-offset-4">{point.link}</Link>}</section>)}
        <section className="border-t border-ink-black pt-4"><h2 className="font-headline text-headline-lg uppercase">Registered US business</h2><p className="font-body text-body-lg mt-3">{legalOperatorDisclosure()}</p></section>
      </div>
      <div className="mt-section-md border-t border-ink-black pt-5 flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-headline text-headline-lg uppercase">Need help?</h2><p className="font-body text-body-md mt-2">Questions about a rug or an order? We are here to help.</p></div><Link href="/contact" className="bg-electric-blue text-white px-5 py-3 font-body text-label-lg uppercase">Contact us</Link></div>
      <p className="font-mono text-mono-sm mt-5">For support, email hello@sooshii.com.</p>
    </section>
  </main><SiteFooter /></>;
}

export const metadata = { alternates: { canonical: "/shop-with-confidence" } };
