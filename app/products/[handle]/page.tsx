import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getCatalogProduct } from "@/lib/data/catalog";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductEditorialSections } from "@/components/products/ProductEditorialSections";
import { LiveProductDetailClient } from "@/components/products/LiveProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductReviews } from "@/components/products/ProductReviews";
import { getLiveProduct, getLiveProducts, getShopPayStoreUrl } from "@/lib/commerce/catalog";
import { isShopifyMode } from "@/lib/commerce/mode";
import { connection } from "next/server";
import { STORE_CONFIG } from "@/lib/config/store";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return { alternates: { canonical: `/products/${encodeURIComponent(handle)}` } };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetailContent params={params} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}

async function ProductDetailContent({ params }: { params: Promise<{ handle: string }> }) {
  if (isShopifyMode) await connection();
  const { handle } = await params;
  const product = isShopifyMode ? await getLiveProduct(handle) : getCatalogProduct(handle);

  if (!product) {
    notFound();
  }
  const shopPayStoreUrl = isShopifyMode && STORE_CONFIG.paymentMethods.enabled.includes("shop-pay") ? await getShopPayStoreUrl() : null;

  return (
      <main className="flex-1">
        <section className="w-full pt-3 md:pt-4">
          <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10">
            <div className="mb-1.5 md:mb-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-gutter-sm font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>BACK TO SHOP</span>
              </Link>
            </div>

            {isShopifyMode && "variants" in product ? <LiveProductDetailClient product={product} shopPayStoreUrl={shopPayStoreUrl} /> : !isShopifyMode && !("variants" in product) ? <ProductDetailClient product={product} /> : null}
          </div>
        </section>

        {isShopifyMode && "variants" in product ? <><ProductReviews productId={product.id} /><LiveRelatedProducts handle={product.handle} collectionIds={product.collections.map((item) => item.id)} /></> : !("variants" in product) ? <ProductEditorialSections product={product} /> : null}
      </main>
  );
}

async function LiveRelatedProducts({ handle, collectionIds }: { handle: string; collectionIds: string[] }) {
  const products = (await getLiveProducts()).filter((item) => item.handle !== handle)
    .sort((a, b) => Number(b.collections.some((item) => collectionIds.includes(item.id))) - Number(a.collections.some((item) => collectionIds.includes(item.id))))
    .slice(0, 4);
  return <><section aria-labelledby="product-confidence-heading" className="bg-white px-6 py-6 sm:px-10 lg:px-12 md:py-8"><div className="mx-auto grid max-w-[1360px] gap-5 border border-ink-black bg-acid-lime p-5 sm:p-6 md:grid-cols-12 md:gap-8 md:p-8"><div className="md:col-span-5"><div className="flex items-center gap-2 text-ink-black"><ShieldCheck size={19} aria-hidden="true" /><span className="font-body text-label-lg uppercase">Shop with confidence</span></div><h2 id="product-confidence-heading" className="mt-3 font-headline text-display-md uppercase text-ink-black">First time shopping with SOOSHII?</h2></div><div className="flex flex-col items-start md:col-span-7"><p className="font-body text-body-lg text-ink-black">We know shopping for hand-tufted rugs from an independent online studio can feel unfamiliar.</p><p className="mt-3 font-body text-body-lg text-ink-black">SOOSHII is operated by <strong className="font-bold">{STORE_CONFIG.legalOperator.name}</strong>, {STORE_CONFIG.legalOperator.jurisdiction}. We&apos;re here to make your shopping experience simple, transparent, and personal.</p><Link href="/shop-with-confidence" className="mt-5 inline-flex min-h-11 items-center justify-center bg-ink-black px-5 py-3 font-body text-label-lg uppercase text-white transition-colors hover:bg-electric-blue">Why you can shop with confidence →</Link></div></div></section>{products.length > 0 && <section aria-labelledby="related-products" className="w-full bg-white py-9 md:py-14 border-t border-light-outline-variant"><div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12"><div className="flex items-end justify-between gap-4 mb-6"><div><p className="font-mono text-mono-sm uppercase mb-2">Keep exploring</p><h2 id="related-products" className="font-headline text-display-md uppercase">You might also love.</h2></div><Link href="/products" className="font-body text-label-lg uppercase underline underline-offset-4 shrink-0">View all →</Link></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">{products.map((item) => <ProductCard key={item.id} product={item} collectionLabel={item.collections[0]?.title} />)}</div></div></section>}</>;
}

function ProductDetailSkeleton() {
  return (
    <main className="flex-1 min-h-screen" aria-label="Loading product">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 pt-3 md:pt-4">
        <div className="h-4 w-28 bg-light-surface-container mb-1.5 md:mb-2 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
          <div className="aspect-square bg-neutral-surface animate-pulse" />
          <div className="py-gutter-md space-y-gutter-lg">
            <div className="h-8 w-3/4 bg-light-surface-container animate-pulse" />
            <div className="h-5 w-1/3 bg-light-surface-container animate-pulse" />
            <div className="h-20 w-full bg-neutral-surface animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}

