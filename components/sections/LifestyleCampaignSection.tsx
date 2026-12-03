import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { LIFESTYLE_CAMPAIGN_CONTENT } from "@/lib/data/homepage";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function LifestyleCampaignSection() {
  return (
    <section className="w-full bg-warm-cream py-section-md overflow-hidden">
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          {/* Left Editorial Type Column (overlaps image slightly on desktop) */}
          <div className="lg:col-span-5 relative z-20 lg:-mr-14 flex flex-col items-start gap-gutter-md">
            <div className="bg-warm-cream/95 py-gutter-sm pr-gutter-md inline-block">
              <h2 className="font-headline text-display-lg text-soft-black uppercase">
                {LIFESTYLE_CAMPAIGN_CONTENT.headlineLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>
            </div>

            <p className="font-body text-body-lg text-soft-black max-w-sm text-pretty">
              {LIFESTYLE_CAMPAIGN_CONTENT.body}
            </p>

            <a
              href={LIFESTYLE_CAMPAIGN_CONTENT.ctaHref}
              className="inline-flex items-center justify-center gap-gutter-sm bg-soft-black text-warm-cream px-6 py-3 rounded-none uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-light-primary-container"
            >
              <span>{LIFESTYLE_CAMPAIGN_CONTENT.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Right Bright Blue Sky Campaign Photography */}
          <div className="lg:col-span-7 relative z-10">
            <Image
              src={LIFESTYLE_CAMPAIGN_CONTENT.imageSrc}
              alt={LIFESTYLE_CAMPAIGN_CONTENT.imageAlt}
              width={680}
              height={390}
              className="w-full h-[280px] sm:h-[340px] lg:h-[390px] object-cover"
            />
          </div>
        </div>
      </RevealSection>
    </section>
  );
}

