import Image from "next/image";
import { SALE_ITEMS } from "@/lib/data/homepage";
import { PinkFlower, YellowStarburst } from "@/components/ui/Graphics";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function SaleItemsSection() {
  return (
    <section id="sale-items" className="w-full bg-warm-cream py-section-md">
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="text-center mb-gutter-xl flex flex-col items-center gap-gutter-sm relative">
          <p className="font-mono text-mono-sm text-light-on-surface-variant uppercase">
            (HAVE FUN EXPLORING)
          </p>
          <h2 className="font-headline text-display-md text-soft-black">
            Yeah! Sale items.
          </h2>
          <YellowStarburst className="hidden md:block w-8 h-8 text-butter-yellow absolute right-8 top-0" />
        </div>

        {/* Staggered Exhibition Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop with 4 breathing cells */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-t border-l border-light-outline-variant">
          {SALE_ITEMS.slice(0, 1).map((item) => (
            <SaleCell key={item.id} item={item} />
          ))}

          {/* Empty Breathing Cell 1 */}
          <div className="hidden lg:flex border-r border-b border-light-outline-variant p-gutter-lg items-end justify-end">
            <PinkFlower className="w-6 h-6 text-bubblegum-pink" />
          </div>

          {SALE_ITEMS.slice(1, 5).map((item) => (
            <SaleCell key={item.id} item={item} />
          ))}

          {/* Empty Breathing Cell 2 */}
          <div className="hidden lg:block border-r border-b border-light-outline-variant p-gutter-lg" />

          {SALE_ITEMS.slice(5, 6).map((item) => (
            <SaleCell key={item.id} item={item} />
          ))}

          {/* Empty Breathing Cell 3 */}
          <div className="hidden lg:block border-r border-b border-light-outline-variant p-gutter-lg" />

          {SALE_ITEMS.slice(6, 8).map((item) => (
            <SaleCell key={item.id} item={item} />
          ))}

          {/* Empty Breathing Cell 4 */}
          <div className="hidden lg:flex border-r border-b border-light-outline-variant p-gutter-lg items-start justify-start">
            <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase">
              ARCHIVE / 2026
            </span>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}

function SaleCell({ item }: { item: (typeof SALE_ITEMS)[number] }) {
  return (
    <a
      href={item.href}
      className="group border-r border-b border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col justify-between min-h-48 sm:min-h-52 hover:bg-light-surface-container-low transition-colors duration-150"
    >
      <div className="flex items-center justify-between gap-gutter-xs">
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {item.catalogNumber}
        </span>
        <span className="font-body text-label-sm bg-soft-lime text-soft-black px-gutter-sm py-gutter-xs uppercase">
          {item.discountBadge}
        </span>
      </div>

      <div className="my-gutter-sm flex items-center justify-center">
        <Image
          src={item.imageSrc}
          alt={item.imageAlt}
          width={112}
          height={112}
          className="w-24 h-24 sm:w-28 sm:h-28 object-contain transition-transform duration-250 ease-card-hover group-hover:scale-105"
        />
      </div>

      <div className="flex items-baseline justify-between gap-gutter-sm">
        <span className="font-body text-label-sm sm:text-label-lg text-soft-black uppercase">
          {item.title}
        </span>
        <span className="font-body text-body-md text-soft-black tabular-nums shrink-0">
          {item.price}
        </span>
      </div>
    </a>
  );
}

