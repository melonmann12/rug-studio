"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck, Star } from "lucide-react";
import type { CatalogProduct } from "@/lib/data/catalog";
import { useCartStore } from "@/lib/store/useCartStore";
import { STORE_CONFIG, legalOperatorDisclosure } from "@/lib/config/store";
import { PaymentMethods } from "@/components/layout/PaymentMethods";
import { PinkFlower, YellowStarburst } from "@/components/ui/Graphics";

interface ProductDetailClientProps {
  product: CatalogProduct;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(
    product.accordions[0]?.id ?? null
  );
  const [addFeedback, setAddFeedback] = useState<"added" | "limit" | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>(product.size);

  const addProduct = useCartStore((state) => state.addProduct);

  const activeImage =
    product.galleryImages[selectedImageIndex] ?? {
      src: product.imageSrc,
      alt: product.imageAlt,
    };

  const filledStars = Math.round(product.rating);

  function handleAddToBag() {
    setAddFeedback(addProduct(product.id, selectedSize) ? "added" : "limit");
    setTimeout(() => setAddFeedback(null), 1800);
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

      {/* Right Column: Title, Description, Accordions, Add to Bag */}
      <div className="lg:col-span-4 order-3 flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-lg">
          <div className="flex items-baseline justify-between gap-gutter-md">
            <h1 className="font-headline text-display-md text-soft-black uppercase">
              {product.title}
            </h1>
            <span className="font-body text-title-lg text-soft-black tabular-nums shrink-0">
              {product.price}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5"
            aria-label={`Rated ${product.rating} out of 5 stars (${product.reviewCount} reviews)`}
          >
            <div className="flex items-center gap-0.5 text-soft-black">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="w-3.5 h-3.5"
                  fill={index < filledStars ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              ({product.reviewCount} reviews)
            </span>
          </div>

          {(process.env.NODE_ENV === "development" || (STORE_CONFIG.paymentMethods.shopPayInstallmentsConfirmed && STORE_CONFIG.paymentMethods.enabled.includes("shop-pay"))) && <p className="font-body text-body-md text-light-on-surface-variant flex flex-wrap items-center gap-1.5 pt-gutter-xs">
            <span>Buy now, pay later with</span><Image src="/payment-logos/wallets/shop-pay.svg" alt="Shop Pay" width={58} height={18} className="w-[58px] h-[18px] object-contain" />
            {process.env.NODE_ENV === "development" && <span className="font-mono text-mono-sm">(development preview)</span>}
          </p>}

          <p className="font-body text-body-lg text-light-on-surface-variant pt-gutter-xs text-pretty">
            {product.shortDescription}
          </p>
        </div>

        <fieldset><legend className="font-body text-label-lg uppercase mb-2">Size</legend><div className="flex gap-2">{["Small", "Medium", "Large"].map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className={`border rounded-[7px_3px_7px_4px] px-3 py-2 font-body text-body-md transition-colors ${selectedSize === size ? "bg-lavender text-soft-black border-soft-black" : "border-light-outline-variant hover:border-soft-black"}`}>{size}</button>)}</div></fieldset>
        {/* Add to Bag Button */}
        <button
          type="button"
          onClick={handleAddToBag}
          disabled={!product.available}
          className="w-full inline-flex items-center justify-center gap-gutter-sm bg-soft-black text-warm-cream px-6 py-3.5 rounded-[9px_4px_9px_5px] uppercase font-body text-label-lg transition-colors duration-150 ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender"
        >
          <span>{!product.available ? "SOLD OUT" : addFeedback === "added" ? "ADDED TO BAG" : "ADD TO BAG"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        {addFeedback === "limit" && <p role="status" className="font-body text-body-md">Maximum quantity for this size is already in your bag.</p>}

        <PaymentMethods variant="product" />

        <aside className="bg-lavender px-4 py-4" aria-labelledby="product-confidence-heading">
          <div className="flex items-center gap-2 text-soft-black"><ShieldCheck size={17} aria-hidden="true" /><span className="font-mono text-mono-sm uppercase">Shop with confidence</span></div>
          <h2 id="product-confidence-heading" className="font-headline text-title-lg uppercase mt-2">First time shopping with RUG STUDIO?</h2>
          <p className="font-body text-body-md mt-2">We know shopping for handmade rugs from an independent online studio can feel unfamiliar.</p>
          {legalOperatorDisclosure() && <p className="font-body text-body-md mt-2">RUG STUDIO is operated by <strong className="font-bold">Dang Tran LLC</strong>, Wyoming, USA. We&apos;re here to make your shopping experience simple, transparent, and personal.</p>}
          <Link href="/shop-with-confidence" className="inline-block mt-3 font-body text-label-lg uppercase underline underline-offset-4">Why you can shop with confidence →</Link>
          {STORE_CONFIG.shopProfileUrl && <a href={STORE_CONFIG.shopProfileUrl} target="_blank" rel="noopener noreferrer" className="block mt-2 font-body text-label-lg uppercase underline underline-offset-4">Find us on Shop ↗</a>}
        </aside>

        {/* Delivery / Features / Care Accordions */}
        <div className="border-t border-light-outline-variant">
          {product.accordions.map((item) => {
            const isOpen = openAccordionId === item.id;
            return (
              <div
                key={item.id}
                className="border-b border-light-outline-variant"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordionId(isOpen ? null : item.id)
                  }
                  aria-expanded={isOpen}
                  className="w-full py-gutter-md flex items-center justify-between gap-gutter-md text-left font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && <div className="pb-gutter-md font-body text-body-md text-light-on-surface-variant text-pretty">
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

