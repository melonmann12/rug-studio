"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { CatalogProduct } from "@/lib/data/catalog";
import { priceCents, useCartStore } from "@/lib/store/useCartStore";
import { STORE_CONFIG } from "@/lib/config/store";
import { PaymentMethods } from "@/components/layout/PaymentMethods";
import { beginHostedCheckout, getHostedCheckoutUrl } from "@/lib/commerce/checkout";
import { HandDrawnUnderline, PinkFlower, YellowStarburst } from "@/components/ui/Graphics";

interface ProductDetailClientProps {
  product: CatalogProduct;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(
    product.accordions[0]?.id ?? null
  );
  const [addFeedback, setAddFeedback] = useState<"added" | "limit" | null>(null);
  const [shopPayNotice, setShopPayNotice] = useState("");
  const [selectedSize, setSelectedSize] = useState<string>(product.size);

  const addProduct = useCartStore((state) => state.addProduct);

  const activeImage =
    product.galleryImages[selectedImageIndex] ?? {
      src: product.imageSrc,
      alt: product.imageAlt,
    };

  const discountPercent = Math.round(
    (1 - priceCents(product.price) / priceCents(product.compareAtPrice)) * 100
  );

  function handleAddToBag() {
    setAddFeedback(addProduct(product.id, selectedSize) ? "added" : "limit");
    setTimeout(() => setAddFeedback(null), 1800);
  }

  function handleShopPay() {
    const result = beginHostedCheckout(getHostedCheckoutUrl());
    if (!result.ready) setShopPayNotice("Shop Pay checkout is not available yet. No order was placed.");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
      {/* Left Column: Vertical Thumbnail Gallery */}
      <div className="lg:col-span-2 order-2 lg:order-1 flex lg:flex-col gap-gutter-md overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
        {product.galleryImages.map((image, index) => {
          const isActive = index === selectedImageIndex;
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setSelectedImageIndex(index)}
              aria-label={`View ${product.title} thumbnail ${index + 1}`}
              aria-pressed={isActive}
              className={`relative w-20 h-20 lg:w-full lg:aspect-square shrink-0 bg-light-surface-container-low p-2 border rounded-[9px_4px_10px_5px] transition-colors duration-150 ${
                isActive
                  ? "border-soft-black"
                  : "border-transparent hover:border-light-outline-variant"
              }`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={120}
                height={120}
                className="w-full h-full object-contain"
              />
            </button>
          );
        })}
      </div>

      {/* Center Column: Large Main Product Image */}
      <div className="lg:col-span-6 order-1 lg:order-2 relative aspect-square bg-light-surface-container-low rounded-[20px_6px_24px_8px] p-gutter-xl flex items-center justify-center isolate">
        <PinkFlower className="absolute right-4 top-6 w-8 sm:w-10 text-bubblegum-pink opacity-75 pointer-events-none z-0" />
        <YellowStarburst className="absolute left-5 bottom-5 w-7 sm:w-9 text-butter-yellow pointer-events-none z-0" />
        {product.badge && (
          <span
            role="status"
            className="absolute top-gutter-lg left-gutter-lg bg-warm-cream text-soft-black px-gutter-sm py-gutter-xs font-body text-label-sm uppercase z-10"
          >
            {product.badge}
          </span>
        )}

        <Image
          src={activeImage.src}
          alt={activeImage.alt}
          width={560}
          height={560}
          priority
          className="relative z-10 w-full h-full object-contain"
        />
      </div>

      {/* Right Column: Title, Accordions, Add to Bag */}
      <div className="lg:col-span-4 order-3 flex flex-col gap-2.5">
        <div className="flex flex-col gap-[5px]">
          <div className="flex w-fit flex-col">
            <h1 className="font-headline text-display-md text-soft-black uppercase">
              {product.title}
            </h1>
            <HandDrawnUnderline className="mt-px h-3 w-28 sm:w-36 text-bubblegum-pink pointer-events-none" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-headline text-headline-md text-soft-black tabular-nums">{product.price}</span>
            <del className="font-body text-body-md text-light-on-surface-variant tabular-nums">{product.compareAtPrice}</del>
            <span className="bg-bubblegum-pink/45 px-1.5 py-0.5 font-mono text-mono-sm text-soft-black tabular-nums">-{discountPercent}%</span>
          </div>

          {process.env.NODE_ENV === "production" && STORE_CONFIG.paymentMethods.shopPayInstallmentsConfirmed && STORE_CONFIG.paymentMethods.enabled.includes("shop-pay") && <p className="font-body text-body-md text-light-on-surface-variant flex flex-wrap items-center gap-1.5 pt-gutter-xs">
            <span>Buy now, pay later with</span><Image src="/payment-logos/wallets/shop-pay.svg" alt="Shop Pay" width={58} height={18} className="w-[58px] h-[18px] object-contain" />
          </p>}
        </div>

        <fieldset><legend className="font-body text-label-lg uppercase mb-2">Size</legend><div className="flex gap-2">{["Small", "Medium", "Large"].map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className={`border rounded-[7px_3px_7px_4px] px-3 py-2 font-body text-body-md transition-colors ${selectedSize === size ? "bg-lavender text-soft-black border-soft-black" : "border-light-outline-variant hover:border-soft-black"}`}>{size}</button>)}</div></fieldset>
        {/* Add to Bag Button */}
        <button
          type="button"
          onClick={handleAddToBag}
          disabled={!product.available}
          className="relative inline-flex h-[77px] w-full cursor-pointer items-center justify-center px-10 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2449A6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M18 8 C30 3 42 3 54 8 S78 13 90 8 S114 3 126 8 S150 13 162 8 S186 3 198 8 S222 13 234 8 S258 3 270 8 S294 13 306 8 S330 3 342 8 C351 12 356 16 352 24 C348 31 356 37 353 44 C351 53 347 61 338 56 C326 51 314 51 302 56 S278 61 266 56 S242 51 230 56 S206 61 194 56 S170 51 158 56 S134 61 122 56 S98 51 86 56 S62 61 50 56 C38 51 26 51 18 56 C9 61 5 49 8 41 C11 34 4 28 8 20 C10 13 11 10 18 8 Z"
              className="fill-brand-blue stroke-[#2449A6]"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          </svg>
          <YellowStarburst className="pointer-events-none absolute left-6 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-butter-yellow" />
          <span className="relative z-10 font-headline text-headline-lg uppercase text-balance">{!product.available ? "SOLD OUT" : addFeedback === "added" ? "ADDED TO BAG" : "ADD TO BAG"}</span>
          <PinkFlower className="pointer-events-none absolute right-6 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-butter-yellow" />
        </button>
        <button
          type="button"
          onClick={handleShopPay}
          disabled={!product.available}
          aria-label="Buy with Shop Pay"
          className="relative -mt-1 inline-flex h-[77px] w-full cursor-pointer items-center justify-center px-10 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2449A6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M18 8 C30 3 42 3 54 8 S78 13 90 8 S114 3 126 8 S150 13 162 8 S186 3 198 8 S222 13 234 8 S258 3 270 8 S294 13 306 8 S330 3 342 8 C351 12 356 16 352 24 C348 31 356 37 353 44 C351 53 347 61 338 56 C326 51 314 51 302 56 S278 61 266 56 S242 51 230 56 S206 61 194 56 S170 51 158 56 S134 61 122 56 S98 51 86 56 S62 61 50 56 C38 51 26 51 18 56 C9 61 5 49 8 41 C11 34 4 28 8 20 C10 13 11 10 18 8 Z"
              className="fill-[#5433eb] stroke-[#2449A6]"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          </svg>
          <YellowStarburst className="pointer-events-none absolute left-6 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-butter-yellow sm:block" />
          <span className="relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap font-headline text-headline-lg uppercase">
            Buy with
            <Image src="/payment-logos/wallets/shop-pay.svg" alt="" width={84} height={20} className="h-5 w-auto brightness-0 invert" />
          </span>
          <PinkFlower className="pointer-events-none absolute right-6 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-butter-yellow sm:block" />
        </button>
        {addFeedback === "limit" && <p role="status" className="font-body text-body-md">Maximum quantity for this size is already in your bag.</p>}
        {shopPayNotice && <p role="status" className="font-body text-body-md">{shopPayNotice}</p>}

        <PaymentMethods variant="product" />

        {/* Temporarily hidden on product detail pages; retain for the owner's review.
        <aside className="rounded-[12px_6px_14px_7px] border border-lavender/50 bg-lavender/10 px-3.5 py-3.5 text-soft-black" aria-labelledby="product-confidence-heading">
          <div className="flex items-center gap-2"><ShieldCheck size={16} aria-hidden="true" /><span className="font-mono text-mono-sm uppercase">Shop with confidence</span></div>
          <h2 id="product-confidence-heading" className="font-headline text-title-md uppercase mt-2">First time shopping with RUG STUDIO?</h2>
          <p className="font-body text-body-md mt-1.5">We know shopping for handmade rugs from an independent online studio can feel unfamiliar.</p>
          {legalOperatorDisclosure() && <p className="font-body text-body-md mt-1.5">RUG STUDIO is operated by <strong className="font-semibold">Dang Tran LLC</strong>, Wyoming, USA. We&apos;re here to make your shopping experience simple, transparent, and personal.</p>}
          <Link href="/shop-with-confidence" className="inline-block mt-2.5 font-body text-label-lg uppercase underline underline-offset-4 hover:text-light-secondary">Why you can shop with confidence →</Link>
          {STORE_CONFIG.shopProfileUrl && <a href={STORE_CONFIG.shopProfileUrl} target="_blank" rel="noopener noreferrer" className="block mt-2 font-body text-label-lg uppercase underline underline-offset-4">Find us on Shop ↗</a>}
        </aside>
        */}

        {/* Delivery / Features / Care Accordions */}
        <div className="border-t border-light-outline-variant/60">
          {product.accordions.map((item) => {
            const isOpen = openAccordionId === item.id;
            return (
              <div
                key={item.id}
                className="border-b border-light-outline-variant/60"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordionId(isOpen ? null : item.id)
                  }
                  aria-expanded={isOpen}
                  className="w-full py-2.5 flex items-center justify-between gap-gutter-md text-left font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && <div className="pb-2.5 font-body text-body-md text-light-on-surface-variant text-pretty">
                  <p>{item.content}</p>
                  {item.id === "delivery" && <p className="flex gap-4 mt-2"><Link href="/shipping-policy" className="underline underline-offset-2">Shipping policy</Link><Link href="/returns" className="underline underline-offset-2">Returns & refunds</Link></p>}
                  {item.id === "care" && <Link href="/rug-care" className="inline-block mt-2 underline underline-offset-2">Rug care guide</Link>}
                </div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

