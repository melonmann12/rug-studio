import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function ContactPage() {
  return <><SiteHeader /><main className="flex-1"><section className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-9 md:py-14"><p className="font-mono text-mono-sm uppercase mb-3">Good questions welcome</p><h1 className="font-headline text-display-lg uppercase">Let&apos;s talk rugs.</h1><p className="font-body text-body-lg max-w-lg mt-4 mb-8">Ask about a piece, share an idea, or tell us what your floor needs. Email us at <a href="mailto:hello@sooshii.com" className="underline">hello@sooshii.com</a>.</p><div className="flex gap-5 mt-8 font-body text-body-md"><Link href="/faq" className="underline">Read the FAQ</Link><Link href="/custom-rugs" className="underline">Explore custom rugs</Link></div></section></main><SiteFooter /></>;
}

export const metadata = { alternates: { canonical: "/contact" } };
