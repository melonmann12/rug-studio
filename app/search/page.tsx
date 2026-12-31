import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SearchResults } from "@/components/search/SearchResults";
import { isShopifyMode } from "@/lib/commerce/mode";
import { getLiveProducts } from "@/lib/commerce/catalog";
import { connection } from "next/server";
export default function SearchPage() { return <><SiteHeader /><main className="flex-1"><Suspense fallback={<div className="min-h-80 bg-neutral-surface animate-pulse" aria-label="Loading search" />}>{isShopifyMode ? <LiveSearch /> : <SearchResults />}</Suspense></main><SiteFooter /></>; }
async function LiveSearch() { await connection(); const products = await getLiveProducts(); return <SearchResults liveProducts={products} />; }

export const metadata = { robots: { index: false, follow: false } };
