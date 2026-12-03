import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HERO_CONTENT } from "@/lib/data/homepage";
import { HandDrawnUnderline, PinkFlower } from "@/components/ui/Graphics";
import { FloatGraphic } from "@/components/ui/MotionPrimitives";

export function HeroSection() {
  return (
    <section className="w-full bg-warm-cream overflow-hidden">
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin pt-6 pb-section-md relative">
        <p className="font-body text-label-lg text-soft-black uppercase mb-gutter-sm relative z-10">
          {HERO_CONTENT.eyebrow}
        </p>

        <div className="relative min-h-[270px] lg:min-h-[350px] flex flex-col justify-center">
          {/* Pink Organic Flower (upper-right, full silhouette visible) */}
          <FloatGraphic
            amplitude={5}
            duration={6}
            className="lg:absolute lg:right-2 lg:-top-4 self-end mb-gutter-sm lg:mb-0 z-30 pointer-events-none"
          >
            <PinkFlower className="w-20 h-20 md:w-28 md:h-28 text-bubblegum-pink" />
          </FloatGraphic>

          {/* Oversized Display Headline */}
          <h1 className="font-display text-display-hero text-soft-black uppercase select-none relative z-10 lg:w-3/4">
            {HERO_CONTENT.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>

          {/* Hand-drawn pink underline beneath headline */}
          <HandDrawnUnderline className="w-44 sm:w-56 md:w-[300px] h-6 mt-gutter-sm text-bubblegum-pink relative z-10" />

          {/* Floating Lavender & Yellow Tufted Rug slightly overlapping typography on desktop */}
          <FloatGraphic
            amplitude={6}
            duration={7}
            delay={0.4}
            className="mt-gutter-md lg:mt-0 lg:absolute lg:right-6 lg:bottom-0 w-full max-w-[240px] sm:max-w-[280px] lg:w-[330px] xl:w-[360px] mx-auto lg:mx-0 z-20 pointer-events-none"
          >
            <Image
              src={HERO_CONTENT.rugImageSrc}
              alt={HERO_CONTENT.rugImageAlt}
              width={360}
              height={274}
              priority
              className="w-full h-auto object-contain"
            />
          </FloatGraphic>
        </div>

        {/* Hero Bottom Row: CTA Bottom-Left & Supporting Text Bottom-Right */}
        <div className="mt-gutter-lg pt-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md relative z-30">
          <a
            href={HERO_CONTENT.ctaHref}
            className="inline-flex items-center justify-center gap-gutter-sm bg-soft-black text-warm-cream px-6 py-3 rounded-none uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-soft-black"
          >
            <span>{HERO_CONTENT.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <p className="font-body text-label-lg text-soft-black uppercase text-left sm:text-right">
            {HERO_CONTENT.supportingText}
          </p>
        </div>
      </div>
    </section>
  );
}

