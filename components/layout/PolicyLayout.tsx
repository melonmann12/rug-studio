import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { STORE_CONFIG, legalOperatorDisclosure } from "@/lib/config/store";

export type PolicySection = { id: string; title: string; paragraphs: readonly string[]; links?: readonly { label: string; href: string }[] };

export function PolicyLayout({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: readonly PolicySection[] }) {
  return <><SiteHeader /><main className="flex-1 w-full max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-section-sm md:py-section-md">
    <p className="font-mono text-mono-sm uppercase mb-3">{eyebrow}</p>
    <h1 className="font-headline text-display-lg uppercase max-w-3xl">{title}</h1>
    <p className="font-body text-body-lg max-w-2xl mt-5">{intro}</p>
    {legalOperatorDisclosure() && <p className="font-body text-body-md max-w-2xl mt-3">{legalOperatorDisclosure()}</p>}
    {!STORE_CONFIG.policy.approved && <p role="note" className="border-l-4 border-butter-yellow pl-4 py-2 font-body text-body-md mt-6 max-w-2xl">Draft for owner and legal review. Business terms are not final; this page does not currently define a live purchase policy.</p>}
    {STORE_CONFIG.policy.approved && STORE_CONFIG.policy.effectiveDate && <p className="font-mono text-mono-sm mt-5">Effective {STORE_CONFIG.policy.effectiveDate}</p>}
    <div className="grid md:grid-cols-[210px_minmax(0,1fr)] gap-8 md:gap-12 mt-section-md">
      <nav aria-label="On this page" className="md:sticky md:top-6 self-start border-t border-soft-black pt-3">
        <h2 className="font-body text-label-lg uppercase mb-3">On this page</h2>
        <ul className="space-y-2 font-body text-body-md">{sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="hover:underline underline-offset-2">{section.title}</a></li>)}</ul>
      </nav>
      <div className="min-w-0">{sections.map((section) => <section id={section.id} key={section.id} className="border-t border-light-outline-variant pt-5 pb-8 scroll-mt-6">
        <h2 className="font-headline text-headline-lg uppercase">{section.title}</h2>
        {section.paragraphs.map((paragraph) => <p key={paragraph} className="font-body text-body-lg mt-3 max-w-[65ch]">{paragraph}</p>)}
        {section.links && <p className="flex flex-wrap gap-4 mt-4">{section.links.map((link) => <Link key={link.href} href={link.href} className="font-body text-label-lg uppercase underline underline-offset-4">{link.label}</Link>)}</p>}
      </section>)}</div>
    </div>
  </main><SiteFooter /></>;
}
