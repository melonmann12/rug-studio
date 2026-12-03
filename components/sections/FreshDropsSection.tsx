import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FRESH_DROPS_PRODUCTS } from "@/lib/data/homepage";
import { ProductCard } from "@/components/products/ProductCard";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function FreshDropsSection() {
  return (
    <section id="fresh-drops" className="w-full bg-warm-cream py-section-md">
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
          <h2 className="font-headline text-display-md text-soft-black uppercase">
            FRESH DROPS.
          </h2>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-gutter-sm bg-warm-cream text-soft-black border border-soft-black px-5 py-2.5 rounded-none uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-soft-black hover:text-warm-cream self-start sm:self-auto"
          >
            <span>VIEW ALL</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
          {FRESH_DROPS_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </RevealSection>
    </section>
  );
}

