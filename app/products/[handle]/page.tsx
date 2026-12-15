import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CATALOG_PRODUCTS, getCatalogProduct } from "@/lib/data/catalog";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductEditorialSections } from "@/components/products/ProductEditorialSections";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    handle: product.handle,
  }));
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
  const { handle } = await params;
  const product = getCatalogProduct(handle);

  if (!product) {
    notFound();
  }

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

            <ProductDetailClient product={product} />
          </div>
        </section>

        <ProductEditorialSections product={product} />
      </main>
  );
}

function ProductDetailSkeleton() {
  return (
    <main className="flex-1" aria-label="Loading product">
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

