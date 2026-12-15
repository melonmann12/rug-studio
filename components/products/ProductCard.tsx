"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProductItem } from "@/lib/types/store";
import { useCartStore } from "@/lib/store/useCartStore";
import { RatingSummary } from "@/components/products/RatingSummary";

interface ProductCardProps { product: ProductItem; collectionLabel?: string; available?: boolean; showRating?: boolean }
export function ProductCard({ product, collectionLabel, available = true }: ProductCardProps) {
  const addProduct = useCartStore(state => state.addProduct);
  const [limitReached, setLimitReached] = useState(false);
  function quickAdd() { if (!addProduct(product.id)) { setLimitReached(true); window.setTimeout(() => setLimitReached(false), 2000); } }
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden border border-ink-black bg-white">
    <Link href={`/products/${product.handle}`} aria-label={`View ${product.title}`} className="relative flex aspect-square items-center justify-center overflow-hidden bg-neutral-surface p-3 md:p-5">
      {!available && <span className="absolute left-3 top-3 z-10 border border-ink-black bg-white px-2 py-1 font-body text-[11px] font-medium uppercase">Sold out</span>}
      <Image src={product.imageSrc} alt={product.imageAlt} width={360} height={360} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.035] motion-reduce:transition-none" />
    </Link>
    <div className="flex min-h-28 flex-1 flex-col gap-3 border-t border-ink-black p-3 sm:min-h-24 sm:flex-row sm:items-start sm:justify-between md:p-4">
      <div className="min-w-0"><Link href={`/products/${product.handle}`} className="block font-headline text-[13px] uppercase leading-tight hover:text-electric-blue md:text-[16px]"><h3>{product.title}</h3></Link><RatingSummary product={product} /><p className="mt-1 font-body text-[13px] font-medium tabular-nums text-ink-black">{product.price}</p>{collectionLabel && <p className="mt-2 font-body text-[10px] font-medium uppercase tracking-normal text-light-on-surface-variant">{collectionLabel}</p>}</div>
      {available && <button type="button" onClick={quickAdd} aria-label={`Quick add ${product.title} to bag`} className="min-h-10 self-start whitespace-nowrap text-label-sm uppercase underline underline-offset-4 hover:text-electric-blue">{limitReached ? "Max in bag" : "Add to bag"}</button>}
    </div>
  </article>;
}
