"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { displayImage, formatMoney, isLiveProduct, preferredVariant, type DisplayProduct } from "@/lib/commerce/presentation";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import { useCartStore } from "@/lib/store/useCartStore";
import { RatingSummary } from "@/components/products/RatingSummary";
import { JudgeRatingSummary } from "@/components/products/JudgeRatingSummary";
export function HomeProductCard({ product }: { product: DisplayProduct }) {
  const live = isLiveProduct(product);
  const image = live ? displayImage(product) : null;
  const variant = live ? preferredVariant(product) : null;
  const addProduct = useCartStore(state => state.addProduct);
  const addLive = useShopifyCartStore(state => state.add);
  const livePending = useShopifyCartStore(state => state.pending);
  const [limitReached, setLimitReached] = useState(false);
  function quickAdd() { if (!addProduct(product.id)) { setLimitReached(true); window.setTimeout(() => setLimitReached(false), 2000); } }
  return <article className="flex h-full min-w-0 flex-col overflow-hidden border border-light-outline-variant bg-white"><Link href={`/products/${product.handle}`} className="relative flex aspect-square items-center justify-center overflow-hidden bg-neutral-surface p-4">{live && !product.availableForSale && <span className="absolute left-3 top-3 z-10 border border-ink-black bg-white px-2 py-1 font-body text-[11px] font-medium uppercase">Sold out</span>}{live ? image ? <Image src={image.url} alt={product.title} width={360} height={360} className="h-full w-full object-contain" /> : <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant">Image coming soon</span> : <Image src={product.imageSrc} alt={product.imageAlt} width={360} height={360} className="h-full w-full object-contain" />}</Link><div className="flex min-h-24 flex-1 flex-col justify-between gap-3 border-t border-light-outline-variant p-4 sm:min-h-20 sm:flex-row sm:items-baseline"><div className="min-w-0"><Link href={`/products/${product.handle}`} className="block font-headline text-[13px] uppercase leading-tight hover:text-electric-blue md:text-[16px]"><h3>{product.title}</h3></Link>{live ? <JudgeRatingSummary productId={product.id} /> : <RatingSummary product={product} />}<p className="mt-1 font-body text-[13px] font-medium tabular-nums text-ink-black">{live ? variant ? formatMoney(variant.price) : "Price unavailable" : product.price}</p>{live && variant?.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount) && <p className="font-body text-[12px] line-through text-light-on-surface-variant">{formatMoney(variant.compareAtPrice)}</p>}</div>{live ? variant?.availableForSale ? <button type="button" disabled={livePending} onClick={() => void addLive(variant.id)} className="min-h-10 self-start whitespace-nowrap text-label-sm uppercase underline underline-offset-4 hover:text-electric-blue disabled:opacity-60">{livePending ? "Adding…" : "Add to bag"}</button> : <span className="min-h-10 self-start whitespace-nowrap text-label-sm uppercase text-light-on-surface-variant">Unavailable</span> : <button type="button" onClick={quickAdd} aria-label={`Add ${product.title} to bag`} className="min-h-10 self-start whitespace-nowrap text-label-sm uppercase underline underline-offset-4 hover:text-electric-blue">{limitReached ? "Max in bag" : "Add to bag"}</button>}</div></article>;
}
