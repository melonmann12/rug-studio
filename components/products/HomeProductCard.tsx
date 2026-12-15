"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProductItem } from "@/lib/types/store";
import { useCartStore } from "@/lib/store/useCartStore";
import { RatingSummary } from "@/components/products/RatingSummary";
export function HomeProductCard({ product }: { product: ProductItem }) {
  const addProduct = useCartStore(state => state.addProduct);
  const [limitReached, setLimitReached] = useState(false);
  function quickAdd() { if (!addProduct(product.id)) { setLimitReached(true); window.setTimeout(() => setLimitReached(false), 2000); } }
  return <article className="flex h-full min-w-0 flex-col overflow-hidden border border-light-outline-variant bg-white"><Link href={`/products/${product.handle}`} className="flex aspect-square items-center justify-center overflow-hidden bg-neutral-surface p-4"><Image src={product.imageSrc} alt={product.imageAlt} width={360} height={360} className="h-full w-full object-contain" /></Link><div className="flex min-h-24 flex-1 flex-col justify-between gap-3 border-t border-light-outline-variant p-4 sm:min-h-20 sm:flex-row sm:items-baseline"><div className="min-w-0"><Link href={`/products/${product.handle}`} className="block font-headline text-[13px] uppercase leading-tight hover:text-electric-blue md:text-[16px]"><h3>{product.title}</h3></Link><RatingSummary product={product} /><p className="mt-1 font-body text-[13px] font-medium tabular-nums text-ink-black">{product.price}</p></div><button type="button" onClick={quickAdd} aria-label={`Add ${product.title} to bag`} className="min-h-10 self-start whitespace-nowrap text-label-sm uppercase underline underline-offset-4 hover:text-electric-blue">{limitReached ? "Max in bag" : "Add to bag"}</button></div></article>;
}
