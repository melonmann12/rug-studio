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
    <div className='[font-family:"Helvetica_Neue",Helvetica,Arial,sans-serif] grid grid-cols-1 lg:grid-cols-[80px_minmax(0,1fr)_272px] xl:grid-cols-[88px_minmax(0,1fr)_288px] gap-3.5 lg:gap-8 xl:gap-10 items-stretch'>
      {/* Left Column: Vertical Thumbnail Gallery */}
      <div className="order-2 lg:order-1 flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible">
        {product.galleryImages.map((image, index) => {
          const isActive = index === selectedImageIndex;
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setSelectedImageIndex(index)}
              aria-label={`View ${product.title} thumbnail ${index + 1}`}
              aria-pressed={isActive}
              className={`relative aspect-square w-16 h-16 lg:w-full lg:h-auto shrink-0 bg-white/80 p-1.5 border rounded-none transition-colors duration-150 ${
                isActive
                  ? "border-soft-black"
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
      <div className="order-1 lg:order-2 flex flex-col items-center justify-between">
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
        <div className="hidden lg:flex flex-col gap-1.5 w-full max-w-[260px] mt-3">
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!product.available}
            className="h-8 w-full bg-soft-black text-white rounded-none text-[12px] font-medium tracking-[0.02em] transition-colors duration-150 hover:bg-soft-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!product.available ? "Sold out" : addFeedback === "added" ? "Added to bag" : "Add to bag"}
          </button>

          <button
            type="button"
            onClick={handleShopPay}
            disabled={!product.available}
            aria-label="Buy with Shop Pay"
            className="h-8 w-full bg-[#5433eb] text-white rounded-none inline-flex items-center justify-center gap-1.5 text-[12px] font-medium tracking-[0.02em] transition-colors duration-150 hover:bg-[#4628d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5433eb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>Buy with</span>
            <Image
              src="/payment-logos/wallets/shop-pay.svg"
              alt=""
              width={54}
              height={14}
              className="h-3 w-auto brightness-0 invert"
            />
          </button>
        </div>
      </div>

      {/* Right Column: Title, Accordions, Add to Bag */}
      <div className="order-3 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-2.5">
        <div className="flex flex-col gap-[5px]">
          <h1 className="text-[28px] sm:text-[31px] leading-[1.1] tracking-[-0.02em] font-semibold text-soft-black uppercase">
            {product.title}
          </h1>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-[18px] font-medium text-soft-black tabular-nums">{product.price}</span>
            <del className="text-[14px] font-normal text-light-on-surface-variant tabular-nums">{product.compareAtPrice}</del>
            <span className="text-[13px] font-medium text-[#A8383B] tabular-nums">-{discountPercent}%</span>
          </div>

          {process.env.NODE_ENV === "production" && STORE_CONFIG.paymentMethods.shopPayInstallmentsConfirmed && STORE_CONFIG.paymentMethods.enabled.includes("shop-pay") && <p className="font-body text-body-md text-light-on-surface-variant flex flex-wrap items-center gap-1.5 pt-gutter-xs">
            <span>Buy now, pay later with</span><Image src="/payment-logos/wallets/shop-pay.svg" alt="Shop Pay" width={58} height={18} className="w-[58px] h-[18px] object-contain" />
          </p>}
        </div>

        <fieldset><legend className="text-[11px] font-medium tracking-[0.06em] uppercase mb-2 text-soft-black">Size</legend><div className="flex gap-2">{["Small", "Medium", "Large"].map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className={`border rounded-none px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black ${selectedSize === size ? "bg-soft-black text-white border-soft-black" : "bg-transparent text-soft-black border-light-outline-variant hover:border-soft-black"}`}>{size}</button>)}</div></fieldset>

        {/* Mobile Purchase Buttons */}
        <div className="flex lg:hidden flex-col gap-2 w-full pt-1">
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!product.available}
            className="h-[46px] w-full bg-soft-black text-white rounded-none text-[14px] font-medium tracking-[0.02em] transition-colors duration-150 hover:bg-soft-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!product.available ? "Sold out" : addFeedback === "added" ? "Added to bag" : "Add to bag"}
          </button>

          <button
            type="button"
            onClick={handleShopPay}
            disabled={!product.available}
            aria-label="Buy with Shop Pay"
            className="h-[46px] w-full bg-[#5433eb] text-white rounded-none inline-flex items-center justify-center gap-1.5 text-[14px] font-medium tracking-[0.02em] transition-colors duration-150 hover:bg-[#4628d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5433eb] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>Buy with</span>
            <Image
              src="/payment-logos/wallets/shop-pay.svg"
              alt=""
              width={64}
              height={16}
              className="h-4 w-auto brightness-0 invert"
            />
          </button>
        </div>

        {addFeedback === "limit" && <p role="status" className="font-body text-body-md">Maximum quantity for this size is already in your bag.</p>}
        {shopPayNotice && <p role="status" className="font-body text-body-md">{shopPayNotice}</p>}

        <PaymentMethods variant="product" />
        </div>

        {/* Delivery / Features / Care Accordions */}
        <div className="border-t border-light-outline-variant/60 lg:mt-auto">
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

