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
import { showCustomRugsHome, showFloorMood, showLifestyleCampaign } from "@/lib/config/storefront-visibility";

export default function HomePage() { return <div className="flex min-h-screen flex-col bg-white"><div className="bg-electric-blue bg-studio-grid-blue"><SiteHeader integrated /><HeroSection /></div><main id="top" className="flex-1"><BrandStatementSection />{isShopifyMode ? <Suspense fallback={<div className="min-h-64 bg-neutral-surface animate-pulse" aria-label="Loading catalog" />}><LiveHomeCatalog /></Suspense> : <><FreshDropsSection />{showFloorMood && <FloorMoodSection />}</>}{showLifestyleCampaign && <LifestyleCampaignSection />}{showCustomRugsHome && <CustomRugsSection />}</main><SiteFooter /></div>; }

async function LiveHomeCatalog() { await connection(); const [products, collections] = await Promise.all([getLiveProducts(), showFloorMood ? getLiveCollections() : Promise.resolve([])]); return <><FreshDropsSection liveProducts={products} />{showFloorMood && <FloorMoodSection liveCollections={collections} />}</>; }

export const metadata = { alternates: { canonical: "/" } };
