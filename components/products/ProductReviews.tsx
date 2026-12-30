"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BadgeCheck, Star, X } from "lucide-react";
import { clearJudgeReviews, loadJudgeReviews } from "@/lib/commerce/judgeme/browser";
import { WriteReviewForm } from "@/components/products/WriteReviewForm";
import type { PublicReview } from "@/lib/commerce/judgeme/reviews";

export function ProductReviews({ productId }: { productId: string | null }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedReview, setSelectedReview] = useState<PublicReview | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(Boolean(productId));
  const loadingMoreRef = useRef(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    loadJudgeReviews(productId).then((data) => {
      if (!active) return;
      setReviews(data.reviews);
      setHasMore(data.hasMore);
      setCanReview(data.canReview);
      setError(false);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId, refresh]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedReview) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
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

  async function loadMore() {
    if (!productId || loading || loadingMoreRef.current || !hasMore) return;
    loadingMoreRef.current = true;
    setLoading(true);
    try {
      const next = await loadJudgeReviews(productId, page + 1);
      setReviews((current) => [...current, ...next.reviews.filter((review) => !current.some((item) => item.id === review.id))]);
      setPage(page + 1);
      setHasMore(next.hasMore);
      setError(false);
    } catch { setError(true); }
    finally { loadingMoreRef.current = false; setLoading(false); }
  }

  return <section id="product-reviews" aria-labelledby="product-reviews-heading" className="w-full bg-white py-5 md:py-6">
    <div className="mx-auto max-w-[960px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-gutter-lg md:px-page-margin">
        <h2 id="product-reviews-heading" className="font-headline text-display-md uppercase">Customer reviews.</h2>
        {productId && canReview && <WriteReviewForm productId={productId} onSubmitted={() => { clearJudgeReviews(productId); setRefresh((value) => value + 1); }} />}
      </div>
      {reviews.length > 0 ? <>
        <div ref={trackRef} role="region" aria-label="Customer reviews" tabIndex={0} onScroll={updateActiveIndex} className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-gutter-lg pb-2 scroll-smooth scroll-px-gutter-lg focus-visible:outline-2 focus-visible:outline-soft-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-page-margin md:pb-0">
          {reviews.map((review) => <ReviewCard key={review.id} review={review} onOpen={() => { setSelectedReview(review); setSelectedImage(0); }} />)}
        </div>
        <div className="mt-1 flex justify-center gap-1 md:hidden" aria-label="Choose a review">
          {reviews.map((review, index) => <button key={review.id} type="button" aria-label={`Go to review ${index + 1}`} aria-current={activeIndex === index ? "true" : undefined} onClick={() => scrollToReview(index)} className="flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black"><span className={`h-2.5 w-2.5 rounded-full ${activeIndex === index ? "bg-soft-black" : "bg-light-outline-variant"}`} /></button>)}
        </div>
      </> : <p className="px-gutter-lg font-body text-body-md text-light-on-surface-variant md:px-page-margin">{error ? "Reviews are temporarily unavailable." : loading ? "Loading reviews…" : "No reviews yet."}</p>}
      {hasMore && <div className="mt-5 flex justify-center"><button type="button" disabled={loading} aria-busy={loading} onClick={() => void loadMore()} className="min-h-11 cursor-pointer touch-manipulation border border-ink-black px-5 py-2 font-body text-label-lg uppercase disabled:cursor-wait disabled:opacity-50">{loading ? "Loading…" : "Load more reviews"}</button></div>}
      {error && reviews.length > 0 && <p role="alert" className="mt-3 px-gutter-lg font-body text-body-md text-light-secondary md:px-page-margin">More reviews could not be loaded. <button type="button" onClick={() => void loadMore()} className="underline">Retry</button></p>}
    </div>
    <dialog ref={dialogRef} aria-labelledby="full-review-title" aria-describedby="full-review-body" onClose={() => setSelectedReview(null)} className="fixed inset-0 m-0 h-dvh max-h-dvh w-screen max-w-none overflow-y-auto bg-white p-0 text-soft-black backdrop:bg-soft-black/65 md:m-auto md:h-auto md:max-h-[80dvh] md:w-[min(90vw,640px)]">
      {selectedReview && <div className="mx-auto flex min-h-full max-w-xl flex-col px-6 py-7 sm:px-10 sm:py-9">
        <button type="button" onClick={() => setSelectedReview(null)} aria-label="Close full review" className="ml-auto flex h-9 w-9 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black"><X size={22} aria-hidden="true" /></button>
        <p className="mt-8 font-body text-body-md md:mt-4">{selectedReview.name}</p>
        {selectedReview.verifiedBuyer && <VerifiedBuyer />}
        <ReviewStars rating={selectedReview.rating} className="mt-3" />
        <h2 id="full-review-title" className="mt-5 font-headline text-display-md uppercase">{selectedReview.title}</h2>
        <p id="full-review-body" className="mt-4 font-body text-body-lg">{selectedReview.body || "Rating only"}</p>
        {selectedReview.images.length > 0 && <div className="mt-5"><Image src={selectedReview.images[selectedImage]} alt={`Photo ${selectedImage + 1} from ${selectedReview.name}'s review`} width={560} height={420} unoptimized className="max-h-[50vh] w-full bg-neutral-surface object-contain" /><div className="mt-2 flex flex-wrap gap-2">{selectedReview.images.map((url, index) => <button key={url} type="button" aria-label={`Preview review photo ${index + 1}`} aria-pressed={selectedImage === index} onClick={() => setSelectedImage(index)} className="border border-light-outline-variant p-1 aria-pressed:border-ink-black"><Image src={url} alt="" width={64} height={64} unoptimized className="h-14 w-14 object-cover" /></button>)}</div></div>}
      </div>}
    </dialog>
  </section>;
}

function ReviewCard({ review, onOpen }: { review: PublicReview; onOpen: () => void }) {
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
  return <article className="relative grid w-[calc(100vw-5rem)] max-w-[265px] shrink-0 snap-start border border-light-outline-variant bg-neutral-surface md:w-full md:max-w-[245px] md:justify-self-center">
    <span aria-hidden="true" className="col-start-1 row-start-1 aspect-[5/6]" />
    <div className="relative z-10 col-start-1 row-start-1 flex flex-col px-6 py-6 text-soft-black">
      <ReviewStars rating={review.rating} />
      <h3 className="mt-3 font-headline text-headline-md uppercase">{review.title}</h3>
      <p ref={bodyRef} className="mt-2 line-clamp-3 font-body text-body-lg">{review.body || "Rating only"}</p>
      {(truncated || review.images.length > 0) && <button type="button" onClick={onOpen} className="mt-1 self-start font-body text-label-lg uppercase underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black">{review.images.length > 0 ? `View photos (${review.images.length})` : "See more"}</button>}
      {review.images.length > 0 && <div className="mt-2 flex gap-1">{review.images.slice(0, 3).map((url, index) => <button key={url} type="button" onClick={onOpen} aria-label={`Open review photo ${index + 1}`}><Image src={url} alt="" width={48} height={48} unoptimized className="h-12 w-12 object-cover" /></button>)}</div>}
      <p className="mt-auto pt-3 font-body text-body-md">{review.name}</p>
      {review.verifiedBuyer && <VerifiedBuyer />}
    </div>
  </article>;
}

function VerifiedBuyer() { return <span className="mt-1 inline-flex items-center gap-1 font-body text-[11px] text-light-on-surface-variant"><BadgeCheck size={13} aria-hidden="true" />Verified buyer</span>; }
function ReviewStars({ rating, className = "" }: { rating: number; className?: string }) { return <div className={`flex items-center gap-0.5 ${className}`} aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={15} fill={index < rating ? "currentColor" : "none"} aria-hidden="true" />)}</div>; }
