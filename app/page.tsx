import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { BrandStatementSection } from "@/components/sections/BrandStatementSection";
import { FreshDropsSection } from "@/components/sections/FreshDropsSection";
import { FloorMoodSection } from "@/components/sections/FloorMoodSection";
import { LifestyleCampaignSection } from "@/components/sections/LifestyleCampaignSection";
import { SaleItemsSection } from "@/components/sections/SaleItemsSection";
import { CustomRugsSection } from "@/components/sections/CustomRugsSection";
import { GiftCardsSection } from "@/components/sections/GiftCardsSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-cream">
      <SiteHeader />

      <main id="top" className="flex-1">
        <HeroSection />
        <BrandStatementSection />
        <FreshDropsSection />
        <FloorMoodSection />
        <LifestyleCampaignSection />
        <SaleItemsSection />
        <CustomRugsSection />
        <GiftCardsSection />
      </main>

      <SiteFooter />
    </div>
  );
}
