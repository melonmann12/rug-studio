"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import type { CommerceProduct } from "@/lib/commerce/types";
import { formatMoney, preferredVariant, selectedVariant } from "@/lib/commerce/presentation";
import { JudgeRatingSummary } from "@/components/products/JudgeRatingSummary";

export function LiveProductDetailClient({ product }: { product: CommerceProduct }) {
  const initial = preferredVariant(product);
  const add = useShopifyCartStore((state) => state.add);
  const pending = useShopifyCartStore((state) => state.pending);
  const cartError = useShopifyCartStore((state) => state.error);
  const [added, setAdded] = useState(false);
  const [selected, setSelected] = useState<Record<string, string>>(
    Object.fromEntries(initial?.selectedOptions.map((option) => [option.name, option.value]) ?? []),
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const options = [...new Set(product.variants.flatMap((variant) => variant.selectedOptions.map((option) => option.name)))].map((name) => ({
    name,
    values: [...new Set(product.variants.flatMap((variant) => variant.selectedOptions.filter((option) => option.name === name).map((option) => option.value)))],
  }));
  const variant = selectedVariant(product, selected);
  const images = product.media.filter((media) => media.image).map((media) => ({ id: media.id, url: media.image!.url, alt: media.alt || product.title }));
  const activeImage = selectedImageIndex !== null ? images[selectedImageIndex] : variant?.image ? { id: variant.id, url: variant.image.url, alt: product.title } : images[0];
  const available = Boolean(variant?.availableForSale && product.availableForSale);
  async function addSelected() { if (!variant || pending) return; setAdded(await add(variant.id)); }

  return <div className={`font-body grid grid-cols-1 gap-3 items-start lg:gap-6 xl:gap-7 ${images.length > 1 ? "lg:grid-cols-[80px_minmax(0,1fr)_272px] xl:grid-cols-[88px_minmax(0,1fr)_288px]" : "lg:grid-cols-[minmax(0,1fr)_272px] xl:grid-cols-[minmax(0,1fr)_288px]"}`}>
    {/* Shopify media thumbnails occupy the same gallery slot as the mock detail. */}
    {images.length > 1 && <div className="order-2 lg:order-1 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">{images.map((image, index) => <button key={image.id} type="button" onClick={() => setSelectedImageIndex(index)} aria-label={`View ${product.title} image ${index + 1}`} aria-pressed={activeImage?.url === image.url} className="relative aspect-square w-16 h-16 lg:w-full lg:h-auto shrink-0 bg-neutral-surface p-1.5 border border-light-outline-variant/50"><Image src={image.url} alt={image.alt} width={80} height={80} className="w-full h-full object-contain" /></button>)}</div>}
    <div className="order-1 lg:order-2 flex flex-col items-center"><div className="relative w-full flex items-start justify-center">{activeImage ? <Image src={activeImage.url} alt={activeImage.alt} width={480} height={440} priority className="w-auto max-w-full max-h-[380px] lg:max-h-[420px] h-auto object-contain object-top" /> : <div className="flex aspect-square w-full items-center justify-center bg-neutral-surface font-mono text-mono-sm uppercase text-light-on-surface-variant">Image coming soon</div>}</div><div className="hidden lg:flex flex-col gap-1.5 w-full max-w-[260px] mt-2"><button type="button" onClick={() => void addSelected()} disabled={!available || pending} className="inline-flex h-11 w-full items-center justify-center border border-ink-black bg-electric-blue font-headline text-[16px] text-white disabled:opacity-60">{!variant ? "UNAVAILABLE" : available ? pending ? "ADDING…" : added ? "ADDED TO BAG" : "ADD TO BAG" : "SOLD OUT"}</button></div></div>
    <div className="order-3 flex flex-col gap-4"><div className="flex flex-col gap-2"><div className="flex flex-col gap-1"><h1 className="font-headline text-[28px] sm:text-[31px] leading-[1.1] text-soft-black uppercase">{product.title}</h1><JudgeRatingSummary productId={product.id} detail /><div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">{variant ? <><span className="font-body text-[18px] font-medium text-soft-black tabular-nums">{formatMoney(variant.price)}</span>{variant.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount) && <span className="font-body text-body-md text-light-on-surface-variant line-through">{formatMoney(variant.compareAtPrice)}</span>}</> : <span className="font-body text-body-md">Price unavailable for this selection</span>}</div></div>
      {options.map(({ name, values }) => <fieldset key={name}><legend className="font-body text-label-lg uppercase mb-2 text-soft-black">{name}</legend><div className="grid grid-cols-3 gap-2">{values.map((value) => {
        const next = { ...selected, [name]: value };
        const matching = selectedVariant(product, next);
        return <button key={value} type="button" aria-pressed={selected[name] === value} onClick={() => { setSelected(next); setSelectedImageIndex(null); setAdded(false); }} className={`box-border h-11 w-full rounded-none border-[1.5px] border-ink-black px-1 font-body text-[13px] font-semibold uppercase tracking-normal transition-colors ${selected[name] === value ? "bg-acid-lime" : "bg-white hover:bg-neutral-surface"}`}>{value}{!matching?.availableForSale && <span className="sr-only"> unavailable</span>}</button>;
      })}</div></fieldset>)}
      {product.description && <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">{product.description}</p>}
      <div className="flex lg:hidden flex-col gap-2 w-full"><button type="button" onClick={() => void addSelected()} disabled={!available || pending} className="inline-flex h-[46px] w-full items-center justify-center border border-ink-black bg-electric-blue font-headline text-[16px] text-white disabled:opacity-60">{!variant ? "UNAVAILABLE" : available ? pending ? "ADDING…" : added ? "ADDED TO BAG" : "ADD TO BAG" : "SOLD OUT"}</button></div>
      {cartError && <p role="alert" className="font-body text-body-md text-light-secondary">{cartError}</p>}
      <div className="border-t border-light-outline-variant/60"><div className="border-b border-light-outline-variant/60 py-2.5"><Link href="/shipping-policy" className="font-body text-label-lg uppercase underline underline-offset-2">Shipping policy</Link></div><div className="border-b border-light-outline-variant/60 py-2.5"><Link href="/returns" className="font-body text-label-lg uppercase underline underline-offset-2">Returns & refunds</Link></div></div>
    </div></div>
  </div>;
}
