import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InquiryForm } from "@/components/forms/InquiryForm";

const steps = ["Share your idea.", "Choose your size and preferences.", "Request a custom design.", "Finalize your rug."];
export default function CustomRugsPage() {
  return <><SiteHeader /><main className="flex-1">
    <section className="border-b border-ink-black bg-vermilion text-ink-black"><div className="mx-auto grid max-w-[1360px] gap-8 px-page-margin-mobile py-12 md:grid-cols-12 md:items-center md:px-page-margin md:py-20"><div className="md:col-span-6"><p className="font-mono text-mono-sm uppercase">SOOSHII / Custom Studio</p><h1 className="mt-5 font-headline text-display-xl uppercase">Your idea.<br />Your rug.</h1><p className="mt-6 max-w-lg text-body-lg">Bring us a shape, a favorite color, or a half-formed idea. Explore how it might become something soft and entirely yours.</p><a href="#inquiry" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full border border-ink-black bg-acid-lime px-7 py-3 text-label-lg uppercase hover:bg-ink-black hover:text-white">Start your idea <ArrowRight size={17} /></a></div><div className="border-2 border-ink-black bg-white p-5 md:col-span-6"><Image src="/images/custom-sun-rug.svg" alt="Colorful custom sun-shaped rug" width={600} height={500} priority className="h-[280px] w-full object-contain md:h-[420px]" /></div></div></section>
    <section className="border-b border-ink-black bg-electric-blue bg-studio-grid-blue py-12 text-white md:py-20"><div className="mx-auto max-w-[1360px] px-page-margin-mobile md:px-page-margin"><p className="font-mono text-mono-sm uppercase">01 / The process</p><h2 className="mt-3 font-headline text-display-lg uppercase">From thought<br />to texture.</h2><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{steps.map((step,index)=><div key={step} className="border-t border-white pt-4"><span className="font-mono text-mono-sm">0{index+1}</span><h3 className="mt-4 font-headline text-headline-lg uppercase">{step}</h3></div>)}</div></div></section>
    <section id="inquiry" className="bg-neutral-surface bg-studio-grid-light py-9 md:py-14"><div className="mx-auto grid max-w-[1360px] gap-8 px-page-margin-mobile md:grid-cols-12 md:px-page-margin"><div className="md:col-span-4"><p className="font-mono text-mono-sm uppercase">02 / Your brief</p><h2 className="mt-3 font-headline text-display-md uppercase">Tell us what you imagine.</h2><p className="mt-5 text-body-md">Use the form to organize your ideas on this device. To send a custom rug inquiry, email your brief and any reference images to hello@sooshii.com.</p></div><div className="border border-ink-black bg-white p-5 md:col-span-8 md:p-8"><InquiryForm kind="custom" /></div></div></section>
    <div className="mx-auto max-w-[1360px] px-page-margin-mobile py-10 text-body-md md:px-page-margin"><Link href="/faq" className="underline underline-offset-4 hover:text-electric-blue">More questions? Visit the FAQ.</Link></div>
  </main><SiteFooter /></>;
}

export const metadata = { alternates: { canonical: "/custom-rugs" } };
