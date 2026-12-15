import { Star } from "lucide-react";
import Link from "next/link";
import type { ProductItem } from "@/lib/types/store";
import { getProductReviewStats } from "@/lib/data/productReviews";

export function RatingSummary({ product, detail = false }: { product: ProductItem; detail?: boolean }) {
  const { rating, count } = getProductReviewStats(product);
  const content = count ? <><span className="flex shrink-0 items-center gap-0.5 text-ink-black" aria-label={`${rating.toFixed(1)} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={detail ? 14 : 12} strokeWidth={1.6} fill={index < Math.round(rating) ? "currentColor" : "none"} aria-hidden="true" />)}</span><span className="text-light-on-surface-variant">{rating.toFixed(1)} · {count} {count === 1 ? "review" : "reviews"}</span></> : <span className="text-light-on-surface-variant">No reviews yet</span>;
  const className = `inline-flex min-h-5 items-center gap-2 font-body text-[11px] font-normal leading-tight tracking-normal ${detail ? "mt-1" : "mt-1.5"}`;
  return detail ? <Link href="#product-reviews" className={`${className} hover:text-electric-blue`}>{content}</Link> : <div className={className}>{content}</div>;
}
