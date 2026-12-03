import Link from "next/link";
import { Mail } from "lucide-react";
import { PinkFlower, YellowStarburst } from "@/components/ui/Graphics";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { PaymentMethods } from "@/components/layout/PaymentMethods";
import { FOOTER_NAV, STORE_CONFIG, legalOperatorDisclosure } from "@/lib/config/store";

export function SiteFooter() {
  return <footer id="footer-newsletter" className="w-full bg-soft-black text-warm-cream pt-section-md pb-gutter-xl overflow-hidden">
    <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1.65fr] gap-8 lg:gap-10 pb-section-md border-b border-dark-outline-variant">
        {FOOTER_NAV.map((column) => <nav key={column.title} aria-label={column.title}>
          <h2 className="font-body text-label-lg uppercase mb-gutter-md">{column.title}</h2>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-dark-on-surface-variant">
            {column.links.map((link) => <li key={link.href}><Link href={link.href} className="inline-block py-0.5 hover:text-warm-cream transition-colors">{link.label}</Link></li>)}
          </ul>
        </nav>)}
        <section className="sm:col-span-2 lg:col-span-1" aria-labelledby="footer-newsletter-title">
          <p className="font-mono text-mono-sm uppercase text-dark-on-surface-variant mb-2">GOOD MAIL. GOOD MOODS.</p>
          <h2 id="footer-newsletter-title" className="font-headline text-headline-lg uppercase">JOIN THE RUG STUDIO COMMUNITY</h2>
          <p className="font-body text-body-md text-dark-on-surface-variant mt-3 max-w-sm">Be the first to discover new handmade rugs, fresh drops, restocks, and little things to brighten your space.</p>
          <NewsletterForm />
          <div className="mt-5 font-body text-body-md text-dark-on-surface-variant">
            {STORE_CONFIG.supportEmail ? <a className="inline-flex gap-2 items-center hover:text-warm-cream" href={`mailto:${STORE_CONFIG.supportEmail}`}><Mail size={15} aria-hidden="true" />{STORE_CONFIG.supportEmail}</a> : <Link href="/contact" className="inline-flex gap-2 items-center hover:text-warm-cream"><Mail size={15} aria-hidden="true" />Contact customer support</Link>}
            {STORE_CONFIG.socialLinks.length > 0 && <ul className="flex gap-4 mt-3">{STORE_CONFIG.socialLinks.map((link) => <li key={link.href}><a href={link.href} rel="noopener noreferrer" target="_blank" className="hover:text-warm-cream">{link.label}</a></li>)}</ul>}
          </div>
        </section>
      </div>
      <PaymentMethods />
      <div className="pt-section-sm flex items-end justify-between gap-gutter-lg relative">
        <p className="font-display text-display-xl text-warm-cream leading-none tracking-tight select-none">{STORE_CONFIG.wordmark}</p>
        <div className="hidden sm:flex items-center gap-gutter-md pb-gutter-sm shrink-0"><YellowStarburst className="w-9 h-9 text-butter-yellow" /><PinkFlower className="w-10 h-10 text-bubblegum-pink" /></div>
      </div>
      <div className="font-mono text-mono-sm text-dark-on-surface-variant mt-gutter-lg flex flex-wrap gap-x-5 gap-y-1">
        <p>Copyright {STORE_CONFIG.copyrightYear} {STORE_CONFIG.brandName}. All rights reserved.</p>
        {legalOperatorDisclosure() && <p>{legalOperatorDisclosure()}</p>}
      </div>
      {process.env.NODE_ENV === "development" && <p className="font-mono text-mono-sm text-dark-on-surface-variant mt-2">Development storefront preview. Checkout, newsletter, and policy details await production integration and approval.</p>}
    </div>
  </footer>;
}
