// import Image from "next/image"; // Restore with the About This Piece section.
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductReviews } from "@/components/products/ProductReviews";
import { SAMPLE_PRODUCT_REVIEWS, getPublishedReviews } from "@/lib/data/productReviews";
import { getRelatedProducts, type CatalogProduct } from "@/lib/data/catalog";
import { STORE_CONFIG } from "@/lib/config/store";

export function ProductEditorialSections({ product }: { product: CatalogProduct }) {
  const related = getRelatedProducts(product);
  const reviews = process.env.NODE_ENV === "production" ? getPublishedReviews(product.handle) : SAMPLE_PRODUCT_REVIEWS;
  return <>
    {/* Campaign note and highlights remain disabled for the minimal product detail. */}
    {/* Temporarily hidden About This Piece section. Restore the full section below when needed.
    <section aria-label="Product lifestyle imagery" className="w-full border-t border-light-outline-variant bg-white pt-6 md:pt-8">
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12">
        <Image src={product.aboutImageSrc} alt={product.aboutImageAlt} width={1360} height={500} className="h-[260px] w-full object-cover sm:h-[380px] lg:h-[460px]" />
        <div className="lg:col-span-5"><span className="font-mono text-mono-sm text-light-on-surface-variant uppercase">About this piece / {product.collection}</span><h2 id="about-piece" className="font-headline text-display-lg uppercase mt-4">{product.aboutHeading}</h2><p className="font-body text-body-lg text-light-on-surface-variant mt-6">{product.aboutBody}</p><div className="grid sm:grid-cols-2 gap-4 mt-6 border-t border-light-outline-variant pt-5"><div><h3 className="font-mono text-mono-sm uppercase mb-2">The idea</h3><p className="font-body text-body-md text-light-on-surface-variant">{product.editorial.inspiration}</p></div><div><h3 className="font-mono text-mono-sm uppercase mb-2">Feel & form</h3><p className="font-body text-body-md text-light-on-surface-variant">{product.editorial.texture}</p></div></div><p className="font-body text-body-md text-light-on-surface-variant mt-4"><strong className="text-soft-black uppercase text-label-lg mr-2">In your space</strong>{product.editorial.placement}</p></div>
      </div>
    </section>
    */}
    <section aria-labelledby="product-confidence-heading" className="bg-white px-6 py-6 sm:px-10 lg:px-12 md:py-8">
      <div className="mx-auto grid max-w-[1360px] gap-5 border border-ink-black bg-acid-lime p-5 sm:p-6 md:grid-cols-12 md:gap-8 md:p-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2 text-ink-black"><ShieldCheck size={19} aria-hidden="true" /><span className="font-body text-label-lg uppercase">Shop with confidence</span></div>
          <h2 id="product-confidence-heading" className="mt-3 font-headline text-display-md uppercase text-ink-black">First time shopping with SOOSHII?</h2>
        </div>
        <div className="flex flex-col items-start md:col-span-7">
          <p className="font-body text-body-lg text-ink-black">We know shopping for handmade rugs from an independent online studio can feel unfamiliar.</p>
          <p className="mt-3 font-body text-body-lg text-ink-black">SOOSHII is operated by <strong className="font-bold">{STORE_CONFIG.legalOperator.name}</strong>, {STORE_CONFIG.legalOperator.jurisdiction}. We&apos;re here to make your shopping experience simple, transparent, and personal.</p>
          <Link href="/shop-with-confidence" className="mt-5 inline-flex min-h-11 items-center justify-center bg-ink-black px-5 py-3 font-body text-label-lg uppercase text-white transition-colors hover:bg-electric-blue">Why you can shop with confidence →</Link>
        </div>
      </div>
    </section>
    {reviews.length ? <ProductReviews reviews={reviews} /> : <section id="product-reviews" className="border-t border-light-outline-variant bg-neutral-surface py-10"><div className="mx-auto max-w-[1180px] px-6 sm:px-10 lg:px-12"><h2 className="font-headline text-display-md uppercase">Customer reviews.</h2><p className="mt-3 font-body text-body-md text-light-on-surface-variant">No reviews yet.</p></div></section>}
    <section aria-labelledby="related-products" className="w-full bg-white py-12 md:py-20 border-t border-light-outline-variant"><div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12"><div className="flex items-end justify-between gap-4 mb-6"><div><p className="font-mono text-mono-sm uppercase mb-2">Keep exploring</p><h2 id="related-products" className="font-headline text-display-md uppercase">You might also love.</h2></div><Link href="/products" className="font-body text-label-lg uppercase underline underline-offset-4 shrink-0">View all →</Link></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">{related.map(item => <ProductCard key={item.id} product={item} collectionLabel={item.collection} available={item.available} />)}</div></div></section>
  </>;
}
