import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { BrandStatementSection } from "@/components/sections/BrandStatementSection";
import { FreshDropsSection } from "@/components/sections/FreshDropsSection";
import { FloorMoodSection } from "@/components/sections/FloorMoodSection";
import { LifestyleCampaignSection } from "@/components/sections/LifestyleCampaignSection";
import { CustomRugsSection } from "@/components/sections/CustomRugsSection";

export default function HomePage() { return <div className="flex min-h-screen flex-col bg-white"><div className="bg-electric-blue bg-studio-grid-blue"><SiteHeader integrated /><HeroSection /></div><main id="top" className="flex-1"><BrandStatementSection /><FreshDropsSection /><FloorMoodSection /><LifestyleCampaignSection /><CustomRugsSection /></main><SiteFooter /></div>; }
