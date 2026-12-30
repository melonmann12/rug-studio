import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LightningBolt, Starburst } from "@/components/ui/ElectricGraphics";
import { HOMEPAGE_IMAGES } from "@/lib/config/homepage-images";

export function HeroSection() {
  return <section className="electric-hero text-white">
    <div className="relative mx-auto max-w-[1360px] px-page-margin-mobile pb-section-sm pt-8 text-center md:px-page-margin md:pt-8">
      <div className="relative mx-auto max-w-5xl">
        <LightningBolt className="pointer-events-none absolute -top-8 left-0 h-12 w-8 text-acid-lime md:left-[10%] md:h-24 md:w-16" />
        <Starburst className="pointer-events-none absolute right-0 -top-8 h-11 w-11 text-hot-pink md:right-[9%] md:top-6 md:h-20 md:w-20" />
        <h1 className="relative z-10 mx-auto max-w-5xl font-headline text-[clamp(2rem,7vw,6rem)] leading-[1.06] tracking-[-.03em] uppercase md:leading-[.96]">GOOD RUGS.<br />GOOD MOODS.</h1>
      </div>
      <p className="mx-auto mt-6 max-w-xl text-body-lg text-pretty">Independent handmade wool rugs tufted for expressive rooms and people who refuse boring floors.</p>
      <Link href="/products" className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink-black bg-acid-lime px-8 py-4 text-label-lg uppercase tracking-wider text-ink-black transition-colors hover:bg-ink-black hover:text-white">Shop all rugs <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
    <div className="mx-auto max-w-[1360px] px-page-margin-mobile md:px-page-margin"><div className="relative h-[280px] overflow-hidden border-x border-t border-ink-black bg-electric-blue bg-studio-grid-blue sm:h-[360px] md:h-[460px]">{HOMEPAGE_IMAGES.hero ? <Image src={HOMEPAGE_IMAGES.hero.src} alt={HOMEPAGE_IMAGES.hero.alt} fill priority sizes="(max-width: 1360px) 100vw, 1280px" className="object-cover object-center" /> : <div className="flex h-full items-center justify-center"><span className="font-headline text-[clamp(3rem,15vw,12rem)] uppercase tracking-[-.055em] text-acid-lime">SOOSHII</span></div>}</div></div>
  </section>;
}
