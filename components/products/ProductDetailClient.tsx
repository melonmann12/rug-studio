"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { CatalogProduct } from "@/lib/data/catalog";
import { useCartStore } from "@/lib/store/useCartStore";
import { STORE_CONFIG } from "@/lib/config/store";
import { PaymentMethods } from "@/components/layout/PaymentMethods";
import { RatingSummary } from "@/components/products/RatingSummary";
import { beginHostedCheckout, getHostedCheckoutUrl } from "@/lib/commerce/checkout";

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

  function handleAddToBag() {
    setAddFeedback(addProduct(product.id, selectedSize) ? "added" : "limit");
    setTimeout(() => setAddFeedback(null), 1800);
  }

  function handleShopPay() {
    const result = beginHostedCheckout(getHostedCheckoutUrl());
    if (!result.ready) setShopPayNotice("Shop Pay checkout is not available yet. No order was placed.");
  }

  return (
    <div className={`font-body grid grid-cols-1 gap-3 items-start lg:gap-6 xl:gap-7 ${product.galleryImages.length > 1 ? "lg:grid-cols-[80px_minmax(0,1fr)_272px] xl:grid-cols-[88px_minmax(0,1fr)_288px]" : "lg:grid-cols-[minmax(0,1fr)_272px] xl:grid-cols-[minmax(0,1fr)_288px]"}`}>
      {/* Left Column: Vertical Thumbnail Gallery */}
      <div className={`order-2 lg:order-1 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible ${product.galleryImages.length < 2 ? "hidden" : ""}`}>
        {product.galleryImages.map((image, index) => {
          const isActive = index === selectedImageIndex;
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setSelectedImageIndex(index)}
              aria-label={`View ${product.title} thumbnail ${index + 1}`}
              aria-pressed={isActive}
              className={`relative aspect-square w-16 h-16 lg:w-full lg:h-auto shrink-0 bg-neutral-surface p-1.5 border rounded-none transition-colors duration-150 ${
                isActive
                  ? "border-electric-blue ring-1 ring-electric-blue"
                  : "border-light-outline-variant/50 hover:border-soft-black/60"
              }`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={80}
                height={80}
                className="w-full h-full object-contain"
              />
            </button>
          );
        })}
      </div>

      {/* Center Column: Large Main Product Image + Centered Purchase Buttons (Desktop) */}
      <div className="order-1 lg:order-2 flex flex-col items-center">
        <div className="relative w-full flex items-start justify-center">
          {product.badge && (
            <span
              role="status"
              className="absolute top-0 left-0 bg-white/90 text-soft-black px-2 py-1 font-body text-label-sm uppercase z-10"
            >
              {product.badge}
            </span>
          )}

          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            width={480}
            height={440}
            priority
            className="w-auto max-w-full max-h-[380px] lg:max-h-[420px] h-auto object-contain object-top"
          />
        </div>

        {/* Desktop Purchase Buttons */}
        <div className="hidden lg:flex flex-col gap-1.5 w-full max-w-[260px] mt-2">
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!product.available}
            className="inline-flex h-11 w-full box-border items-center justify-center rounded-none border border-ink-black bg-electric-blue font-headline text-[16px] font-normal tracking-normal text-white transition-colors duration-150 hover:bg-ink-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!product.available ? "SOLD OUT" : addFeedback === "added" ? "ADDED TO BAG" : "ADD TO BAG"}
          </button>

          <button
            type="button"
            onClick={handleShopPay}
            disabled={!product.available}
            aria-label="Checkout with Shop Pay"
            className="inline-flex h-11 w-full box-border items-center justify-center rounded-none border border-ink-black bg-[#5433eb] transition-colors duration-150 hover:bg-[#4628d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5433eb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Image
              src="/payment-logos/wallets/shop-pay.svg"
              alt=""
              width={92}
              height={22}
              className="h-[22px] w-auto brightness-0 invert"
            />
          </button>
        </div>
      </div>

      {/* Right Column: Title, Accordions, Add to Bag */}
      <div className="order-3 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[28px] sm:text-[31px] leading-[1.1] text-soft-black uppercase">
            {product.title}
          </h1>
          <RatingSummary product={product} detail />
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="font-body text-[18px] font-medium text-soft-black tabular-nums">{product.price}</span>
          </div>

          {process.env.NODE_ENV === "production" && STORE_CONFIG.paymentMethods.shopPayInstallmentsConfirmed && STORE_CONFIG.paymentMethods.enabled.includes("shop-pay") && <p className="font-body text-body-md text-light-on-surface-variant flex flex-wrap items-center gap-1.5 pt-gutter-xs">
            <span>Buy now, pay later with</span><Image src="/payment-logos/wallets/shop-pay.svg" alt="Shop Pay" width={58} height={18} className="w-[58px] h-[18px] object-contain" />
          </p>}
        </div>

        <fieldset><legend className="font-body text-label-lg uppercase mb-2 text-soft-black">Size</legend><div className="grid grid-cols-3 gap-2">{["Small", "Medium", "Large"].map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className={`box-border h-11 w-full rounded-none border-[1.5px] border-ink-black px-1 font-body text-[13px] font-semibold uppercase tracking-normal text-ink-black transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black ${selectedSize === size ? "bg-acid-lime" : "bg-white hover:bg-neutral-surface"}`}>{size}</button>)}</div></fieldset>

        {/* Mobile Purchase Buttons */}
        <div className="flex lg:hidden flex-col gap-2 w-full">
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!product.available}
            className="inline-flex h-[46px] w-full box-border items-center justify-center rounded-none border border-ink-black bg-electric-blue font-headline text-[16px] font-normal tracking-normal text-white transition-colors duration-150 hover:bg-ink-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!product.available ? "SOLD OUT" : addFeedback === "added" ? "ADDED TO BAG" : "ADD TO BAG"}
          </button>

          <button
            type="button"
            onClick={handleShopPay}
            disabled={!product.available}
            aria-label="Checkout with Shop Pay"
            className="inline-flex h-[46px] w-full box-border items-center justify-center rounded-none border border-ink-black bg-[#5433eb] transition-colors duration-150 hover:bg-[#4628d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5433eb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Image
              src="/payment-logos/wallets/shop-pay.svg"
              alt=""
              width={92}
              height={22}
              className="h-[22px] w-auto brightness-0 invert"
            />
          </button>
        </div>

        {addFeedback === "limit" && <p role="status" className="font-body text-body-md">Maximum quantity for this size is already in your bag.</p>}
        {shopPayNotice && <p role="status" className="font-body text-body-md">{shopPayNotice}</p>}

        <PaymentMethods variant="product" />
        </div>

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

