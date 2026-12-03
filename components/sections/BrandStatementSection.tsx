import { BRAND_STATEMENT_CONTENT } from "@/lib/data/homepage";
import {
  PinkFlower,
  ScallopedEdge,
  YellowStarburst,
} from "@/components/ui/Graphics";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function BrandStatementSection() {
  return (
    <section
      id="brand-statement"
      className="w-full bg-brand-blue text-white relative overflow-hidden"
    >
      <ScallopedEdge
        position="top"
        className="w-full h-5 md:h-7 text-warm-cream block pointer-events-none"
      />

      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-10 md:py-12 text-center flex flex-col items-center gap-gutter-sm relative">
        <YellowStarburst className="hidden md:block w-8 h-8 text-butter-yellow absolute left-12 top-1/2 -translate-y-1/2" />

        <h2 className="font-headline text-display-md text-white text-balance">
          {BRAND_STATEMENT_CONTENT.headline}
        </h2>
        <p className="font-body text-base md:text-lg font-medium text-white/95 text-pretty max-w-xl">
          {BRAND_STATEMENT_CONTENT.body}
        </p>

        <PinkFlower className="hidden md:block w-8 h-8 text-bubblegum-pink absolute right-12 top-1/2 -translate-y-1/2" />
      </RevealSection>

      <ScallopedEdge
        position="bottom"
        className="w-full h-5 md:h-7 text-warm-cream block pointer-events-none"
      />
    </section>
  );
}
