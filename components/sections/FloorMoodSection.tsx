import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FLOOR_MOOD_CATEGORIES } from "@/lib/data/homepage";
import { YellowStarburst } from "@/components/ui/Graphics";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function FloorMoodSection() {
  return (
    <section
      id="categories"
      className="w-full bg-warm-cream py-section-md overflow-hidden"
    >
      <RevealSection className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg relative">
          <h2 className="font-headline text-display-lg text-soft-black uppercase max-w-2xl text-balance">
            FIND YOUR FLOOR MOOD.
          </h2>
          <div className="flex items-center gap-gutter-md">
            <YellowStarburst className="hidden md:block w-7 h-7 text-butter-yellow shrink-0" />
            <p className="font-body text-body-md text-light-on-surface-variant max-w-xs text-pretty">
              Tufted by hand in small batches. Pick a mood to anchor your room.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg pt-gutter-md items-center">
          {FLOOR_MOOD_CATEGORIES.map((category) => (
            <a
              key={category.id}
              href={category.href}
              className={`group relative flex flex-col justify-between ${category.bgColorClass} text-soft-black p-gutter-lg min-h-60 rounded-xs ${category.rotationClass} ${category.offsetClass ?? ""} hover:rotate-0 transition-transform duration-250 ease-card-hover overflow-visible`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm uppercase tabular-nums">
                  {category.indexLabel}
                </span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </div>

              <div className="my-gutter-sm flex items-center justify-center lg:-mx-4">
                <Image
                  src={category.imageSrc}
                  alt={category.imageAlt}
                  width={150}
                  height={150}
                  className="w-32 h-32 sm:w-36 sm:h-36 object-contain transition-transform duration-250 ease-card-hover group-hover:scale-105"
                />
              </div>

              <h3 className="font-headline text-headline-md text-soft-black uppercase">
                {category.title}
              </h3>
            </a>
          ))}
        </div>
      </RevealSection>
    </section>
  );
}

