import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CUSTOM_RUGS_CONTENT } from "@/lib/data/homepage";
import { CustomArrow, YellowStarburst } from "@/components/ui/Graphics";
import { FloatGraphic, RevealSection } from "@/components/ui/MotionPrimitives";

export function CustomRugsSection() {
  return (
    <section
      id="custom-rugs"
      className="w-full bg-bubblegum-pink text-soft-black py-section-lg overflow-hidden"
    >
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin relative">
        <div className="relative flex flex-col lg:block min-h-[290px]">
          <div className="relative z-10 lg:w-3/4 flex flex-col items-start gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <YellowStarburst className="w-6 h-6 text-butter-yellow" />
              <span className="font-mono text-mono-sm text-soft-black uppercase">
                {CUSTOM_RUGS_CONTENT.eyebrow}
              </span>
            </div>

            <h2 className="font-headline text-display-xl text-soft-black uppercase">
              {CUSTOM_RUGS_CONTENT.headlineLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <div className="flex items-center gap-gutter-md">
              <p className="font-body text-body-lg text-soft-black max-w-sm text-pretty">
                {CUSTOM_RUGS_CONTENT.body}
              </p>
              <CustomArrow className="hidden md:block w-16 h-9 text-soft-black shrink-0" />
            </div>

            <a
              href={CUSTOM_RUGS_CONTENT.ctaHref}
              className="inline-flex items-center justify-center gap-gutter-sm bg-soft-black text-warm-cream px-6 py-3 rounded-none uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-light-primary-container mt-gutter-sm"
            >
              <span>{CUSTOM_RUGS_CONTENT.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <FloatGraphic
            amplitude={5}
            duration={6}
            className="mt-gutter-xl lg:mt-0 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 w-full max-w-[260px] lg:w-[320px] mx-auto lg:mx-0 z-20 pointer-events-none"
          >
            <Image
              src={CUSTOM_RUGS_CONTENT.imageSrc}
              alt={CUSTOM_RUGS_CONTENT.imageAlt}
              width={320}
              height={284}
              className="w-full h-auto object-contain"
            />
          </FloatGraphic>
        </div>
      </RevealSection>
    </section>
  );
}

