import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LightningBolt, Starburst } from "@/components/ui/ElectricGraphics";
import { HOMEPAGE_IMAGES } from "@/lib/config/homepage-images";

export function HeroSection() {
  return <section className="electric-hero text-white">
    <div className="relative mx-auto max-w-[1360px] px-page-margin-mobile pb-9 pt-7 text-center md:px-page-margin md:pb-10 md:pt-8">
      <div className="relative mx-auto max-w-5xl">
        <LightningBolt className="pointer-events-none absolute -top-8 left-0 h-12 w-8 text-acid-lime md:left-[10%] md:h-24 md:w-16" />
        <Starburst className="pointer-events-none absolute right-0 -top-8 h-11 w-11 text-hot-pink md:right-[9%] md:top-6 md:h-20 md:w-20" />
        <h1 className="relative z-10 mx-auto max-w-5xl font-headline text-[clamp(2rem,7vw,6rem)] leading-[1.06] tracking-[-.03em] uppercase md:leading-[.96]">GOOD RUGS.<br />GOOD MOODS.</h1>
      </div>
      <p className="mx-auto mt-4 max-w-xl text-body-lg text-pretty">Independent handmade wool rugs tufted for expressive rooms and people who refuse boring floors.</p>
      <Link href="/products" className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink-black bg-acid-lime px-8 py-3 text-label-lg uppercase tracking-wider text-ink-black transition-colors hover:bg-ink-black hover:text-white">Shop all rugs <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
    <div className="mx-auto max-w-[1360px] px-page-margin-mobile md:px-page-margin"><div className="relative overflow-hidden border-x border-t border-ink-black bg-electric-blue bg-studio-grid-blue sm:h-[250px] md:h-[310px]">
      <Image src="/hero-section/hero-section2.png" alt="Colorful handmade rugs in a sunlit room" width={1774} height={887} sizes="(max-width: 640px) 100vw, 640px" fetchPriority="high" className="block h-auto w-full sm:hidden" />
      {HOMEPAGE_IMAGES.hero ? <Image src={HOMEPAGE_IMAGES.hero.src} alt={HOMEPAGE_IMAGES.hero.alt} fill sizes="(max-width: 1360px) 100vw, 1280px" fetchPriority="high" className="hidden object-cover object-center sm:block" /> : <Image src="/hero-section/hero-section.png" alt="Colorful handmade rugs in a sunlit room" fill sizes="(max-width: 1360px) 100vw, 1280px" fetchPriority="high" className="hidden object-cover object-center sm:block" />}
    </div></div>
  </section>;
}
