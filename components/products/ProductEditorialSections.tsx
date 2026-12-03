import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { getRelatedProducts, type CatalogProduct } from "@/lib/data/catalog";
import { CustomArrow, HandDrawnUnderline, PinkFlower, ScallopedCardBg, ScallopedEdge, YellowStarburst } from "@/components/ui/Graphics";

export function ProductEditorialSections({ product }: { product: CatalogProduct }) {
  const related = getRelatedProducts(product);
  return <>
    <section aria-label={`${product.title} editorial note`} className="w-full bg-brand-blue text-white overflow-hidden">
      <ScallopedEdge position="top" className="w-full h-4 md:h-5 text-warm-cream block pointer-events-none" />
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-5 sm:py-6 relative text-center">
        <YellowStarburst className="hidden sm:block absolute left-8 top-1/2 -translate-y-1/2 w-7 h-7 text-butter-yellow pointer-events-none" />
        <h2 className="font-headline text-headline-lg uppercase text-balance max-w-2xl mx-auto">{product.title} brings {product.color.toLowerCase()} color and {product.shape.toLowerCase()} form to your floor.</h2>
        <PinkFlower className="hidden sm:block absolute right-8 top-1/2 -translate-y-1/2 w-7 h-7 text-bubblegum-pink pointer-events-none" />
      </div>
      <ScallopedEdge position="bottom" className="w-full h-4 md:h-5 text-warm-cream block pointer-events-none" />
    </section>
    <section aria-labelledby="about-piece" className="w-full bg-warm-cream py-section-md">
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 relative pb-8 sm:pb-10 sm:pr-10 isolate">
          <PinkFlower className="absolute -top-4 right-2 sm:right-8 w-10 h-10 text-bubblegum-pink pointer-events-none z-0" />
          <Image src={product.aboutImageSrc} alt={product.aboutImageAlt} width={640} height={460} loading="eager" className="relative z-10 w-full h-[260px] sm:h-[330px] object-cover rounded-[19%_5%_17%_4%/14%_19%_8%_14%]" />
          <div className="absolute right-0 bottom-0 z-20 w-28 h-28 sm:w-36 sm:h-36 bg-light-surface-container-low border-[5px] border-warm-cream p-2 rotate-3 rounded-[22%_8%_24%_7%]">
            <Image src={product.imageSrc} alt={`${product.title} rug silhouette`} width={150} height={150} className="w-full h-full object-contain" />
          </div>
        </div>
        <div className="lg:col-span-6 flex flex-col items-start">
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase mb-3">About this piece / {product.collection}</span>
          <h2 id="about-piece" className="font-headline text-display-lg text-soft-black text-balance uppercase">{product.aboutHeading}</h2>
          <HandDrawnUnderline className="w-28 h-3 text-bubblegum-pink mt-1 pointer-events-none" />
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty mt-4">{product.aboutBody}</p>
          <div className="grid sm:grid-cols-2 gap-5 mt-6 border-t border-light-outline-variant pt-5">
            <div><h3 className="font-body text-label-lg uppercase mb-2">The idea</h3><p className="font-body text-body-md text-light-on-surface-variant">{product.editorial.inspiration}</p></div>
            <div><h3 className="font-body text-label-lg uppercase mb-2">Feel & form</h3><p className="font-body text-body-md text-light-on-surface-variant">{product.editorial.texture}</p></div>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant mt-5"><strong className="text-soft-black uppercase text-label-lg mr-2">In your space</strong>{product.editorial.placement}</p>
        </div>
      </div>
    </section>
    <section aria-labelledby="product-highlights" className="w-full bg-warm-cream py-section-sm border-y border-light-outline-variant overflow-hidden">
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin"><h2 id="product-highlights" className="font-headline text-display-md uppercase mb-5">It&apos;s all in the details.</h2><dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5 items-center">{[
        { label: "Shape", value: product.shape, color: "text-bubblegum-pink", rotate: "-rotate-2", icon: <PinkFlower className="w-7 h-7 text-soft-black" /> },
        { label: "Color", value: product.color, color: "text-lavender", rotate: "rotate-2", icon: <YellowStarburst className="w-7 h-7 text-soft-black" /> },
        { label: "Size category", value: product.size, color: "text-butter-yellow", rotate: "-rotate-1", icon: <CustomArrow className="w-8 h-7 text-soft-black" /> },
      ].map((item) => <div key={item.label} className={`relative aspect-[320/192] min-w-0 max-w-[320px] w-full ${item.rotate} transition-transform duration-200 hover:rotate-0 motion-reduce:transform-none`}>
        <ScallopedCardBg className={`absolute inset-0 w-full h-full pointer-events-none ${item.color}`} />
        <div className="relative z-10 h-full flex flex-col justify-between px-5 py-4 sm:px-6 sm:py-5 text-soft-black">
          <div className="flex justify-between items-start gap-2"><dt className="font-mono text-mono-sm uppercase">{item.label}</dt><span aria-hidden="true" className="shrink-0">{item.icon}</span></div>
          <dd className="font-headline text-headline-md sm:text-display-md uppercase text-balance">{item.value}</dd>
        </div>
      </div>)}</dl></div>
    </section>
    <ProductReviews rating={product.rating} count={product.reviewCount} />
    <section aria-labelledby="related-products" className="w-full bg-warm-cream py-section-md">
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin"><div className="flex items-end justify-between gap-4 mb-6"><div><p className="font-mono text-mono-sm uppercase mb-2">Keep exploring</p><div className="flex items-center gap-2"><h2 id="related-products" className="font-headline text-display-md uppercase">You might also love.</h2><PinkFlower className="hidden sm:block w-7 h-7 text-bubblegum-pink shrink-0 pointer-events-none" /></div></div><Link href="/products" className="font-body text-label-lg uppercase underline underline-offset-4 shrink-0">View all →</Link></div><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg gap-y-8">{related.map((item) => <ProductCard key={item.id} product={item} collectionLabel={item.collection} available={item.available} />)}</div></div>
    </section>
  </>;
}

export function ProductReviews({ rating, count }: { rating: number; count: number }) {
  return <section aria-labelledby="product-reviews" className="w-full bg-warm-cream py-section-sm border-b border-light-outline-variant"><div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin flex flex-col sm:flex-row sm:items-center justify-between gap-5"><div><p className="font-mono text-mono-sm uppercase mb-2">Development review preview</p><div className="flex items-center gap-2"><h2 id="product-reviews" className="font-headline text-display-md uppercase">Good words.</h2><YellowStarburst className="w-6 h-6 text-butter-yellow pointer-events-none" /></div><p className="font-body text-body-md text-light-on-surface-variant mt-2">Rating and review count are mock data. Customer reviews and submissions are not connected yet.</p></div><div className="flex items-center gap-3 sm:shrink-0"><strong className="font-headline text-display-md tabular-nums">{rating.toFixed(1)}</strong><div><div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }).map((_, index) => <Star key={index} size={15} fill={index < Math.round(rating) ? "currentColor" : "none"} aria-hidden="true" />)}</div><p className="font-mono text-mono-sm mt-1">{count} mock reviews</p></div></div></div></section>;
}
