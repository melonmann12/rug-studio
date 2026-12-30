import Link from "next/link";
import { Mail } from "lucide-react";
import { PaymentLogos } from "@/components/layout/PaymentLogos";
import { FOOTER_NAV, STORE_CONFIG, legalOperatorDisclosure } from "@/lib/config/store";

export function SiteFooter() {
  return <footer id="footer-contact" className="w-full overflow-hidden border-t border-ink-black bg-ink-black pb-6 pt-5 text-white md:pt-6">
    <div className="mx-auto max-w-[1360px] px-page-margin-mobile md:px-page-margin">
      <PaymentLogos variant="footer" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 border-b border-white/20 pb-9 pt-7 lg:grid-cols-12 lg:gap-8 lg:pb-10 lg:pt-8">
        {FOOTER_NAV.map(column => <nav key={column.title} aria-label={column.title} className="lg:col-span-3"><h2 className="mb-4 text-label-sm uppercase text-acid-lime">{column.title}</h2><ul className="space-y-2 text-body-md">{column.links.map(link => <li key={link.href}><Link href={link.href} className="hover:text-acid-lime">{link.label}</Link></li>)}</ul></nav>)}
        <section className="col-span-2 lg:col-span-6" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title" className="text-label-sm uppercase text-acid-lime">Get in touch</h2><p className="mt-4 max-w-sm text-body-md text-white/80">Questions about rugs or an order? We&apos;re here to help.</p><div className="mt-5 text-body-md text-white/80">{STORE_CONFIG.supportEmail ? <a className="inline-flex items-center gap-2 hover:text-acid-lime" href={`mailto:${STORE_CONFIG.supportEmail}`}><Mail size={15} />{STORE_CONFIG.supportEmail}</a> : <Link href="/contact" className="inline-flex items-center gap-2 hover:text-acid-lime"><Mail size={15} />Contact customer support</Link>}</div></section>
      </div>
      <div className="border-b border-white/20 py-5"><div className="space-y-1 font-body text-[12px] font-normal text-white/70"><p>© {STORE_CONFIG.copyrightYear} SOOSHII. All rights reserved.</p>{legalOperatorDisclosure() && <p>{legalOperatorDisclosure()}</p>}</div></div>
      <p className="overflow-hidden pt-6 text-center font-headline text-[clamp(4.5rem,17.8vw,15rem)] leading-[.85] tracking-[-.045em] text-acid-lime select-none">SOOSHII</p>
    </div>
  </footer>;
}
