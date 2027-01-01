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
        <section className="col-span-2 lg:col-span-6" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title" className="text-label-sm uppercase text-acid-lime">Get in touch</h2><p className="mt-4 max-w-sm text-body-md text-white/80">Questions about rugs or an order? Email us and we&apos;ll reply within 24 hours.</p><div className="mt-5 text-body-md text-white/80">{STORE_CONFIG.supportEmail ? <a className="inline-flex items-center gap-2 hover:text-acid-lime" href={`mailto:${STORE_CONFIG.supportEmail}`}><Mail size={15} />{STORE_CONFIG.supportEmail}</a> : <Link href="/contact" className="inline-flex items-center gap-2 hover:text-acid-lime"><Mail size={15} />Contact customer support</Link>}</div><div className="mt-5 flex items-center gap-4">{STORE_CONFIG.socialLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex min-h-11 min-w-11 items-center justify-center border border-white/30 text-white transition-colors hover:border-acid-lime hover:text-acid-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acid-lime">{label === "Instagram" ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" /></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.1 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.6 0-4.3 1.6-4.3 4.5v2.1H8.8v3.2h2.8V21h3.5Z" /></svg>}</a>)}</div></section>
      </div>
      <div className="border-b border-white/20 py-5"><div className="space-y-1 font-body text-[12px] font-normal text-white/70"><p>© {STORE_CONFIG.copyrightYear} SOOSHII. All rights reserved.</p>{legalOperatorDisclosure() && <p>{legalOperatorDisclosure()}</p>}</div></div>
      <p className="overflow-hidden pt-6 text-center font-headline text-[clamp(4.5rem,17.8vw,15rem)] leading-[.85] tracking-[-.045em] text-acid-lime select-none">SOOSHII</p>
    </div>
  </footer>;
}
