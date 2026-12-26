import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { BrandStatementSection } from "@/components/sections/BrandStatementSection";
import { FreshDropsSection } from "@/components/sections/FreshDropsSection";
import { FloorMoodSection } from "@/components/sections/FloorMoodSection";
import { LifestyleCampaignSection } from "@/components/sections/LifestyleCampaignSection";
import { CustomRugsSection } from "@/components/sections/CustomRugsSection";
import { Suspense } from "react";
import { isShopifyMode } from "@/lib/commerce/mode";
import { getLiveCollections, getLiveProducts } from "@/lib/commerce/catalog";
import { connection } from "next/server";

export default function HomePage() { return <div className="flex min-h-screen flex-col bg-white"><div className="bg-electric-blue bg-studio-grid-blue"><SiteHeader integrated /><HeroSection /></div><main id="top" className="flex-1">{isShopifyMode ? <Suspense fallback={<div className="min-h-80 bg-neutral-surface animate-pulse" aria-label="Loading catalog" />}><LiveHomeCatalog /></Suspense> : <><BrandStatementSection /><FreshDropsSection /><FloorMoodSection /></>}<LifestyleCampaignSection /><CustomRugsSection /></main><SiteFooter /></div>; }

async function LiveHomeCatalog() { await connection(); const [products, collections] = await Promise.all([getLiveProducts(), getLiveCollections()]); return <><BrandStatementSection liveProduct={products[0] ?? null} /><FreshDropsSection liveProducts={products} /><FloorMoodSection liveCollections={collections} /></>; }
