import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogClient } from "@/components/products/CatalogClient";
import { COLLECTIONS } from "@/lib/data/collections";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";
import { isShopifyMode } from "@/lib/commerce/mode";
import { getLiveCollections, getLiveProducts } from "@/lib/commerce/catalog";
import { connection } from "next/server";
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) { const { handle } = await params; return { alternates: { canonical: `/collections/${encodeURIComponent(handle)}` } }; }
export default function CollectionPage({ params }: { params: Promise<{ handle: string }> }) { return <><SiteHeader /><main className="flex-1"><Suspense fallback={<div className="min-h-screen bg-neutral-surface animate-pulse" aria-label="Loading collection" />}>{isShopifyMode ? <LiveCollectionContent params={params} /> : <CollectionContent params={params} />}</Suspense></main><SiteFooter /></>; }
async function CollectionContent({ params }: { params: Promise<{ handle: string }> }) { const { handle } = await params; const collection = COLLECTIONS.find((item) => item.handle === handle); if (!collection) notFound(); const count = CATALOG_PRODUCTS.filter((product) => product.collection === collection.name).length; return <><section className={`${collection.accent} border-b border-ink-black py-6 md:py-8 bg-studio-grid-light`}><div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin"><Link href="/collections" className="font-body text-label-lg uppercase underline underline-offset-4">← All collections</Link><div className="mt-5 md:mt-6"><p className="font-mono text-mono-sm uppercase">{count} rugs / The collection</p><h1 className="font-headline text-display-xl uppercase mt-2 break-words">{collection.name}.</h1><p className="font-body text-body-lg max-w-sm mt-3">{collection.description}</p></div></div></section><Suspense fallback={<div className="min-h-80" />}><CatalogClient fixedCollection={collection.name} /></Suspense><nav aria-label="Related collections" className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pb-section-md"><h2 className="font-headline text-headline-lg uppercase mb-4">Explore another mood</h2><div className="flex gap-3 flex-wrap">{COLLECTIONS.filter((item) => item.handle !== handle).map((item) => <Link key={item.handle} href={`/collections/${item.handle}`} className="border border-ink-black bg-neutral-surface px-4 py-2 font-body hover:bg-acid-lime text-label-lg uppercase">{item.name} ↗</Link>)}</div></nav></>; }

async function LiveCollectionContent({ params }: { params: Promise<{ handle: string }> }) {
  await connection();
  const { handle } = await params;
  const [collections, products] = await Promise.all([getLiveCollections(), getLiveProducts()]);
  const collection = collections.find((item) => item.handle === handle);
  if (!collection) notFound();
  const count = products.filter((item) => item.collections.some((entry) => entry.handle === handle)).length;
  return <><section className="bg-lavender border-b border-ink-black py-6 md:py-8 bg-studio-grid-light"><div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin"><Link href="/collections" className="font-body text-label-lg uppercase underline underline-offset-4">← All collections</Link><div className="mt-5 md:mt-6"><p className="font-mono text-mono-sm uppercase">{count} rugs / The collection</p><h1 className="font-headline text-display-xl uppercase mt-2 break-words">{collection.title}.</h1>{collection.description && <p className="font-body text-body-lg max-w-sm mt-3">{collection.description}</p>}</div></div></section><Suspense fallback={<div className="min-h-80" />}><CatalogClient liveProducts={products} liveCollections={collections} fixedCollectionHandle={handle} /></Suspense><nav aria-label="Related collections" className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pb-section-md"><h2 className="font-headline text-headline-lg uppercase mb-4">Explore another mood</h2><div className="flex gap-3 flex-wrap">{collections.filter((item) => item.handle !== handle).map((item) => <Link key={item.id} href={`/collections/${item.handle}`} className="border border-ink-black bg-neutral-surface px-4 py-2 font-body hover:bg-acid-lime text-label-lg uppercase">{item.title} ↗</Link>)}</div></nav></>;
}
