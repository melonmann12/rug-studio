"use client";

import { useEffect, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import { ScallopedCardBg, YellowStarburst } from "@/components/ui/Graphics";
import type { ProductReview } from "@/lib/data/productReviews";

export function ProductReviews({ reviews }: { reviews: readonly ProductReview[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedReview, setSelectedReview] = useState<ProductReview | null>(null);
  const colors = ["text-bubblegum-pink", "text-lavender", "text-butter-yellow"] as const;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedReview) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [selectedReview]);

  function updateActiveIndex() {
    const track = trackRef.current;
    if (!track || window.matchMedia("(min-width: 768px)").matches) return;

    const cards = Array.from(track.children) as HTMLElement[];
    const firstOffset = cards[0]?.offsetLeft ?? 0;
    const nearestIndex = cards.reduce((nearest, card, index) => {
      const distance = Math.abs(card.offsetLeft - firstOffset - track.scrollLeft);
      const nearestDistance = Math.abs(cards[nearest].offsetLeft - firstOffset - track.scrollLeft);
      return distance < nearestDistance ? index : nearest;
    }, 0);
    setActiveIndex(nearestIndex);
  }

  function scrollToReview(index: number) {
    const track = trackRef.current;
    const cards = track?.children as HTMLCollectionOf<HTMLElement> | undefined;
    if (!track || !cards?.[index]) return;
    track.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
    setActiveIndex(index);
  }

  return (
    <section aria-labelledby="product-reviews" className="w-full bg-warm-cream py-5 md:py-6">
      <div className="mx-auto max-w-[960px]">
        <div className="mb-3 flex items-center gap-2 px-gutter-lg md:px-page-margin">
          <h2 id="product-reviews" className="font-headline text-display-md uppercase">Good words.</h2>
          <YellowStarburst className="h-6 w-6 text-butter-yellow pointer-events-none" />
        </div>
        <div
          ref={trackRef}
          role="region"
          aria-label="Customer reviews"
          tabIndex={0}
          onScroll={updateActiveIndex}
          className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-gutter-lg pb-2 scroll-smooth scroll-px-gutter-lg focus-visible:outline-2 focus-visible:outline-soft-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-page-margin md:pb-0"
        >
          {reviews.map((review, index) => <ReviewCard key={review.name} review={review} color={colors[index % colors.length]} onOpen={() => setSelectedReview(review)} />)}
        </div>
        <div className="mt-1 flex justify-center gap-1 md:hidden" aria-label="Choose a review">
          {reviews.map((review, index) => (
            <button
              key={review.name}
              type="button"
              aria-label={`Go to review ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={() => scrollToReview(index)}
              className="flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black"
            ><span className={`h-2.5 w-2.5 rounded-full ${activeIndex === index ? "bg-soft-black" : "bg-light-outline-variant"}`} /></button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialogRef}
        aria-labelledby="full-review-title"
        aria-describedby="full-review-body"
        onClose={() => setSelectedReview(null)}
        className="fixed inset-0 m-0 h-dvh max-h-dvh w-screen max-w-none overflow-y-auto bg-warm-cream p-0 text-soft-black backdrop:bg-soft-black/65 md:m-auto md:h-auto md:max-h-[80dvh] md:w-[min(90vw,640px)] md:rounded-[16px_6px_20px_8px]"
      >
        {selectedReview && <div className="mx-auto flex min-h-full max-w-xl flex-col px-6 py-7 sm:px-10 sm:py-9">
          <button type="button" onClick={() => setSelectedReview(null)} aria-label="Close full review" className="ml-auto flex h-9 w-9 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black"><X size={22} aria-hidden="true" /></button>
          <p className="mt-8 font-mono text-mono-sm uppercase md:mt-4">{selectedReview.name}</p>
          <ReviewStars rating={selectedReview.rating} className="mt-3" />
          <h2 id="full-review-title" className="mt-5 font-headline text-display-md uppercase">{selectedReview.title}</h2>
          <p id="full-review-body" className="mt-4 font-body text-body-lg">{selectedReview.body}</p>
        </div>}
      </dialog>
    </section>
  );
}

function ReviewCard({ review, color, onOpen }: { review: ProductReview; color: string; onOpen: () => void }) {
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const update = () => setTruncated(body.scrollHeight > body.clientHeight + 1);
    const observer = new ResizeObserver(update);
    observer.observe(body);
    update();
    return () => observer.disconnect();
  }, [review.body]);

  return <article className="relative grid w-[calc(100vw-5rem)] max-w-[265px] shrink-0 snap-start md:w-full md:max-w-[245px] md:justify-self-center">
    <span aria-hidden="true" className="col-start-1 row-start-1 aspect-[5/6]" />
    <ScallopedCardBg portrait strokeWidth={1.75} className={`pointer-events-none absolute inset-0 h-full w-full ${color}`} />
    <div className="relative z-10 col-start-1 row-start-1 flex flex-col px-6 py-6 text-soft-black">
      <ReviewStars rating={review.rating} />
      <h3 className="mt-3 font-headline text-headline-md uppercase">{review.title}</h3>
      <p ref={bodyRef} className="mt-2 line-clamp-3 font-body text-body-lg">{review.body}</p>
      {truncated && <button type="button" onClick={onOpen} className="mt-1 self-start font-body text-label-lg uppercase underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black">See more</button>}
      <p className="mt-auto pt-3 font-mono text-mono-sm uppercase">{review.name}</p>
    </div>
  </article>;
}

function ReviewStars({ rating, className = "" }: { rating: number; className?: string }) {
  return <div className={`flex items-center gap-0.5 ${className}`} aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, starIndex) => <Star key={starIndex} size={15} fill={starIndex < rating ? "currentColor" : "none"} aria-hidden="true" />)}
  </div>;
}
