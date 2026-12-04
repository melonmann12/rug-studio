"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { useState } from "react";
import type { ProductItem } from "@/lib/types/store";
import { useCartStore } from "@/lib/store/useCartStore";

interface ProductCardProps {
  product: ProductItem;
  collectionLabel?: string;
  available?: boolean;
  showRating?: boolean;
}

export function ProductCard({ product, collectionLabel, available = true, showRating = true }: ProductCardProps) {
  const addProduct = useCartStore((state) => state.addProduct);
  const [limitReached, setLimitReached] = useState(false);
  const filledStars = Math.round(product.rating);

  function quickAdd() {
    if (!addProduct(product.id)) {
      setLimitReached(true);
      window.setTimeout(() => setLimitReached(false), 2000);
    }
  }

  return (
    <article className="group flex flex-col h-full">
      <div className="relative aspect-square bg-light-surface-container-low p-gutter-md flex items-center justify-center overflow-hidden">
        {(product.badge || !available) && (
          <span role="status" className="absolute top-gutter-md left-gutter-md bg-warm-cream text-soft-black px-gutter-sm py-gutter-xs font-body text-label-sm uppercase z-10">
            {available ? product.badge : "SOLD OUT"}
          </span>
        )}
        <Link href={`/products/${product.handle}`} className="w-full h-full flex items-center justify-center">
          <Image src={product.imageSrc} alt={product.imageAlt} width={320} height={320} className="w-full h-full object-contain transition-transform duration-250 ease-card-hover group-hover:scale-105 motion-reduce:transition-none" />
        </Link>
        {available && <button type="button" onClick={quickAdd} aria-label={`Quick add ${product.title} to bag`} className="absolute bottom-gutter-md right-gutter-md bg-soft-black text-warm-cream px-gutter-md py-gutter-xs font-body text-label-sm uppercase opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 z-10">
          {limitReached ? "MAX IN BAG" : "+ QUICK ADD"}
        </button>}
      </div>
      <div className="pt-gutter-md flex flex-col gap-1">
        {collectionLabel && <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">{collectionLabel} collection</span>}
        <div className="flex items-baseline justify-between gap-gutter-sm">
          <Link href={`/products/${product.handle}`} className="font-body text-title-md text-soft-black uppercase hover:text-light-secondary transition-colors"><h3>{product.title}</h3></Link>
          <p className="font-body text-body-md text-light-on-surface-variant tabular-nums shrink-0">{product.price}</p>
        </div>
        {showRating && <div className="flex items-center gap-1.5" aria-label={`Rated ${product.rating} out of 5 stars (${product.reviewCount} reviews, development data)`}>
          <div className="flex items-center gap-0.5 text-soft-black">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="w-3 h-3" fill={index < filledStars ? "currentColor" : "none"} aria-hidden="true" />)}</div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">({product.reviewCount})</span>
        </div>}
      </div>
    </article>
  );
}
