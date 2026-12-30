import Image from "next/image";
import { Starburst } from "@/components/ui/ElectricGraphics";
import { HOMEPAGE_IMAGES } from "@/lib/config/homepage-images";

export function BrandStatementSection() {
  return <section id="brand-statement" className="border-t border-ink-black bg-acid-lime py-12 text-ink-black md:py-20"><div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-8 px-page-margin-mobile md:grid-cols-12 md:gap-8 md:px-page-margin"><div className="md:col-span-8"><h2 className="font-headline text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.04] tracking-[-.025em] uppercase">NOT JUST RUGS.<br />LITTLE PIECES OF ART FOR EVERYDAY LIFE.</h2><p className="mt-6 text-[clamp(1.25rem,2vw,1.5rem)] font-bold leading-tight">A little color. A little comfort. A lot of personality.</p></div><div className="flex justify-start md:col-span-4 md:justify-end"><div className="relative flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-2 border-ink-black bg-white sm:h-56 sm:w-56 md:h-64 md:w-64">{HOMEPAGE_IMAGES.brand ? <Image src={HOMEPAGE_IMAGES.brand.src} alt={HOMEPAGE_IMAGES.brand.alt} fill sizes="(max-width: 640px) 176px, (max-width: 768px) 224px, 256px" className="object-cover" /> : <Starburst className="h-28 w-28 text-hot-pink sm:h-36 sm:w-36" aria-hidden="true" />}</div></div></div></section>;
}
