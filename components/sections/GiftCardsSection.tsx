import { ArrowRight } from "lucide-react";
import { GIFT_CARDS_CONTENT } from "@/lib/data/homepage";
import { ScallopedCardBg } from "@/components/ui/Graphics";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function GiftCardsSection() {
  return (
    <section className="w-full bg-warm-cream py-section-lg overflow-hidden">
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin text-center flex flex-col items-center">
        <div className="relative w-full flex flex-col items-center">
          <h2 className="font-headline text-display-xl text-soft-black uppercase tracking-tight relative z-10 max-w-3xl text-balance">
            {GIFT_CARDS_CONTENT.headline}
          </h2>

          {/* Positive top spacing ensures the gift cards never obscure the headline */}
          <div className="relative z-20 flex flex-col sm:flex-row items-center justify-center gap-gutter-lg mt-gutter-xl mb-gutter-xl">
            {GIFT_CARDS_CONTENT.cards.map((card) => (
              <div
                key={card.id}
                className={`relative w-56 sm:w-64 h-36 sm:h-40 ${card.rotationClass} ${card.overlapClass ?? ""} flex flex-col justify-between p-5 text-soft-black transition-transform duration-250 ease-card-hover hover:rotate-0`}
              >
                <ScallopedCardBg
                  className={`absolute inset-0 w-full h-full ${
                    card.variant === "pink"
                      ? "text-bubblegum-pink"
                      : "text-lavender"
                  }`}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-headline text-title-lg text-soft-black">
                    rug studio.
                  </span>
                  <span className="font-mono text-mono-sm uppercase">
                    GIFT CARD
                  </span>
                </div>
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-body text-label-sm uppercase">
                    {card.subtitle}
                  </span>
                  <span className="font-headline text-headline-md tabular-nums">
                    {card.amount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-gutter-sm">
          <p className="font-body text-body-md mb-gutter-md">Gift card concept preview. Purchase is not available yet.</p>
          <a
            href={GIFT_CARDS_CONTENT.ctaHref}
            className="inline-flex items-center justify-center gap-gutter-sm bg-soft-black text-warm-cream px-6 py-3 rounded-none uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-light-primary-container"
          >
            <span>{GIFT_CARDS_CONTENT.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </RevealSection>
    </section>
  );
}

