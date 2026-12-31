"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import type { CommerceProduct } from "@/lib/commerce/types";
import { formatMoney, preferredVariant, selectedVariant } from "@/lib/commerce/presentation";
import { dimensionDisplay } from "@/lib/commerce/dimensions";
import { JudgeRatingSummary } from "@/components/products/JudgeRatingSummary";
import { PaymentLogos } from "@/components/layout/PaymentLogos";
import { ShopPayButton } from "@/components/products/ShopPayButton";
import { ShippingBenefit } from "@/components/products/ShippingBenefit";
import { consentChoice, productData, trackMeta } from "@/lib/analytics/meta";
import { trackGA4 } from "@/lib/analytics/ga4";

export function LiveProductDetailClient({ product, shopPayStoreUrl }: { product: CommerceProduct; shopPayStoreUrl: string | null }) {
  const initial = preferredVariant(product);
  const viewed = useRef<string | null>(null);
  const viewedGA4 = useRef<string | null>(null);
  useEffect(() => {
    const send = () => {
      if (consentChoice() !== true || !initial) return;
      const data = productData(initial.id, initial.price, product.title);
      if (!data) return;
      if (viewed.current !== product.id) { viewed.current = product.id; trackMeta("ViewContent", data); }
      if (viewedGA4.current !== product.id && trackGA4("view_item", { currency: data.currency, value: data.value, items: [{ item_id: data.content_ids[0], item_name: product.title, price: data.value, quantity: 1 }] })) viewedGA4.current = product.id;
    };
    send();
    window.addEventListener("sooshii:consent", send);
    return () => window.removeEventListener("sooshii:consent", send);
  }, [product.id, product.title, initial]);
  const add = useShopifyCartStore((state) => state.add);
  const pending = useShopifyCartStore((state) => state.pending);
  const cartError = useShopifyCartStore((state) => state.error);
  const [added, setAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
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
  const variantSize = variant?.selectedOptions.find((option) => dimensionDisplay(option.value))?.value
    ?? variant?.selectedOptions.find((option) => /size|dimension/i.test(option.name))?.value
    ?? variant?.title;
  const dimensions = (variantSize && dimensionDisplay(variantSize) ? variantSize : null)
    ?? variant?.dimensions
    ?? (product.variants.some((item) => item.dimensions) ? null : product.dimensions);
  const dimensionUnits = dimensions ? dimensionDisplay(dimensions) : null;
  const details = [
    ...(dimensions ? [{ label: "Dimensions", value: dimensionUnits ? `${dimensionUnits.original}\n${dimensionUnits.secondary}` : dimensions }] : []),
    ...(product.specifications ?? []),
  ];
  async function addSelected() { if (!variant || pending) return; setAdded(await add(variant.id)); }

  return <div className={`font-body grid grid-cols-1 gap-3 items-start lg:gap-6 xl:gap-7 ${images.length > 1 ? "lg:grid-cols-[80px_minmax(0,1fr)_320px] xl:grid-cols-[88px_minmax(0,1fr)_340px]" : "lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]"}`}>
    {/* Shopify media thumbnails occupy the same gallery slot as the mock detail. */}
    {images.length > 1 && <div className="order-2 lg:order-1 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">{images.map((image, index) => <button key={image.id} type="button" onClick={() => setSelectedImageIndex(index)} aria-label={`View ${product.title} image ${index + 1}`} aria-pressed={activeImage?.url === image.url} className="relative aspect-square w-16 h-16 lg:w-full lg:h-auto shrink-0 bg-neutral-surface p-1.5 border border-light-outline-variant/50"><Image src={image.url} alt={image.alt} width={80} height={80} className="w-full h-full object-contain" /></button>)}</div>}
    <div className="order-1 lg:order-2 flex flex-col items-center"><div className="relative flex aspect-square w-full items-start justify-center lg:aspect-auto lg:h-[420px]">{activeImage ? <Image src={activeImage.url} alt={activeImage.alt} width={480} height={440} loading="eager" fetchPriority="high" className="h-auto max-h-full w-auto max-w-full object-contain object-top" /> : <div className="flex aspect-square w-full items-center justify-center bg-neutral-surface font-mono text-mono-sm uppercase text-light-on-surface-variant">Image coming soon</div>}</div></div>
    <div className="order-3 flex flex-col gap-4"><div className="flex flex-col gap-2"><div className="flex flex-col gap-1"><h1 className="font-headline text-[28px] sm:text-[31px] leading-[1.1] text-soft-black uppercase">{product.title}</h1><JudgeRatingSummary productId={product.id} detail /><ShippingBenefit /><div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">{variant ? <><span className="font-body text-[18px] font-medium text-soft-black tabular-nums">{formatMoney(variant.price)}</span>{variant.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount) && <span className="font-body text-body-md text-light-on-surface-variant line-through">{formatMoney(variant.compareAtPrice)}</span>}</> : <span className="font-body text-body-md">Price unavailable for this selection</span>}</div></div>
      {options.map(({ name, values }) => {
        const isSizeOption = /size|dimension/i.test(name) || values.some((value) => dimensionDisplay(value));
        return <fieldset key={name}><legend className="font-body text-label-lg uppercase mb-2 text-soft-black">{name}</legend><div className={`grid gap-2 ${isSizeOption ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3"}`}>{values.map((value) => {
        const next = { ...selected, [name]: value };
        const matching = selectedVariant(product, next);
        const sizeUnits = isSizeOption ? dimensionDisplay(value) : null;
        return <button key={value} type="button" aria-pressed={selected[name] === value} onClick={() => { setSelected(next); setSelectedImageIndex(null); setAdded(false); }} className={`box-border flex min-h-11 w-full flex-col items-center justify-center rounded-none border-[1.5px] border-ink-black px-1 py-1 text-center font-body text-[12px] font-semibold uppercase leading-tight tracking-normal transition-colors sm:text-[13px] ${selected[name] === value ? "bg-acid-lime" : "bg-white hover:bg-neutral-surface"}`}><span>{value}</span>{sizeUnits && <span className="mt-0.5 text-[11px] font-normal normal-case">{sizeUnits.secondary}</span>}{!matching?.availableForSale && <span className="sr-only"> unavailable</span>}</button>;
      })}</div></fieldset>;})}
      <button type="button" onClick={() => void addSelected()} disabled={!available || pending} className="inline-flex h-[46px] w-full items-center justify-center border border-ink-black bg-electric-blue font-headline text-[16px] text-white transition-colors hover:bg-ink-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black disabled:cursor-not-allowed disabled:opacity-60">{!variant ? "UNAVAILABLE" : available ? pending ? "ADDING…" : added ? "ADDED TO BAG" : "ADD TO BAG" : "SOLD OUT"}</button>
      {shopPayStoreUrl && available && !pending && variant && <ShopPayButton storeUrl={shopPayStoreUrl} variantId={variant.id} price={variant.price} productTitle={product.title} variantTitle={variant.title} />}
      <PaymentLogos variant="product" />
      {cartError && <p role="alert" className="font-body text-body-md text-light-secondary">{cartError}</p>}
      <div className="border-t border-light-outline-variant/60">
        {[
          { id: "details", title: "Product Details" },
          { id: "shipping", title: "Shipping Policy" },
          { id: "returns", title: "Returns & Refunds" },
        ].map(({ id, title }) => {
          const isOpen = openAccordion === id;
          return <section key={id} className="border-b border-light-outline-variant/60">
            <h2><button type="button" aria-expanded={isOpen} aria-controls={`product-${id}-content`} onClick={() => setOpenAccordion(isOpen ? null : id)} className="flex w-full items-center justify-between gap-4 py-2.5 text-left font-body text-label-lg text-soft-black uppercase transition-colors hover:text-light-secondary"><span>{title}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" /></button></h2>
            {isOpen && <div id={`product-${id}-content`} className="pb-3 font-body text-body-md text-light-on-surface-variant">
              {id === "details" && (details.length ? <dl className="grid gap-2">{details.map(({ label, value }) => <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3"><dt className="text-soft-black">{label}</dt><dd className="min-w-0 whitespace-pre-line break-words">{value}</dd></div>)}</dl> : <p>Product specifications are not available yet.</p>)}
              {id === "shipping" && <><p>FREE SHIPPING TO US, CANADA, UK, AUSTRALIA &amp; EUROPE. Handmade production takes 7–14 calendar days. Estimated shipping time after production is 7–10 days, excluding Sundays. Rugs dispatch from Vietnam through GKE Logistics for international delivery. Import duties are not necessarily prepaid.</p><Link href="/shipping-policy" className="mt-2 inline-block underline underline-offset-2">Read full shipping policy</Link></>}
              {id === "returns" && <><p>Request cancellation within 48 hours of payment for a full refund. After delivery, contact us before returning a rug. We individually assess serious defects, shipping damage, incorrect items, and products materially different from their description. Email hello@sooshii.com with your order number, a description, and reasonable photographs. An approved refund may not require a physical return; minor handmade variation or change of mind does not automatically qualify for a refund. Mandatory consumer rights remain in place.</p><Link href="/returns" className="mt-2 inline-block underline underline-offset-2">Read full returns & refunds policy</Link></>}
            </div>}
          </section>;
        })}
      </div>
    </div></div>
  </div>;
}
