import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogClient } from "@/components/products/CatalogClient";

export default function ProductsPage() {
  return <div className="min-h-screen flex flex-col bg-warm-cream"><SiteHeader /><main id="top" className="flex-1"><Suspense fallback={<div className="min-h-[500px]" />}><CatalogClient /></Suspense></main><SiteFooter /></div>;
}
