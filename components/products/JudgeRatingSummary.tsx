"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { loadJudgeReviews } from "@/lib/commerce/judgeme/browser";
import type { ReviewSummary } from "@/lib/commerce/judgeme/reviews";

export function JudgeRatingSummary({ productId, detail = false }: { productId: string; detail?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(detail);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (detail || visible) return;
    const element = container.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "250px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [detail, visible]);
  useEffect(() => {
    if (!visible) return;
    let active = true;
    loadJudgeReviews(productId).then((data) => { if (active) setSummary(data.summary); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [productId, visible]);
  const className = `inline-flex min-h-5 items-center gap-2 font-body text-[11px] font-normal leading-tight tracking-normal ${detail ? "mt-1" : "mt-1.5"}`;
  const rating = summary?.rating ?? 0;
  const count = summary?.count ?? 0;
  const content = count > 0 ? <><span className="flex shrink-0 items-center gap-0.5 text-ink-black" aria-label={`${rating.toFixed(1)} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={detail ? 14 : 12} strokeWidth={1.6} fill={index < Math.round(rating) ? "currentColor" : "none"} aria-hidden="true" />)}</span><span className="text-light-on-surface-variant">{rating.toFixed(1)} · {count} {count === 1 ? "review" : "reviews"}</span></> : <span className="text-light-on-surface-variant">{failed ? "Reviews unavailable" : "No reviews yet"}</span>;
  return detail ? <Link href="#product-reviews" className={`${className} hover:text-electric-blue`}>{content}</Link> : <div ref={container} className={className}>{content}</div>;
}
