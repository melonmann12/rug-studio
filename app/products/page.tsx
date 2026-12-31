import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogClient } from "@/components/products/CatalogClient";
import { isShopifyMode } from "@/lib/commerce/mode";
import { getLiveCollections, getLiveProducts } from "@/lib/commerce/catalog";
import { connection } from "next/server";

export default function ProductsPage() {
  return <div className="min-h-screen flex flex-col bg-white"><SiteHeader /><main id="top" className="flex-1"><Suspense fallback={<div className="min-h-screen bg-neutral-surface animate-pulse" aria-label="Loading catalog" />}>{isShopifyMode ? <LiveProducts /> : <CatalogClient />}</Suspense></main><SiteFooter /></div>;
}

async function LiveProducts() { await connection(); const [products, collections] = await Promise.all([getLiveProducts(), getLiveCollections()]); return <CatalogClient liveProducts={products} liveCollections={collections} />; }

export const metadata = { alternates: { canonical: "/products" } };
