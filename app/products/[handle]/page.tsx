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
    <div className="min-h-screen flex flex-col bg-[linear-gradient(to_bottom,#FDF4F4_0%,#FFFFFF_420px,#FFFFFF_100%)]">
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
        <section className="w-full pt-4 pb-8 md:pt-5 md:pb-10">
          <div className="max-w-[1180px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="mb-2 md:mb-3">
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
      <div className="max-w-[1180px] mx-auto px-6 sm:px-10 lg:px-12 pt-4 pb-8 md:pt-5 md:pb-10">
        <div className="h-4 w-28 bg-light-surface-container mb-2 md:mb-3 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
          <div className="aspect-square bg-light-surface-container-low animate-pulse" />
          <div className="py-gutter-md space-y-gutter-lg">
            <div className="h-8 w-3/4 bg-light-surface-container animate-pulse" />
            <div className="h-5 w-1/3 bg-light-surface-container animate-pulse" />
            <div className="h-20 w-full bg-light-surface-container-low animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}

