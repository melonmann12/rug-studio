import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FaqContent } from "@/components/layout/FaqContent";
export default function FaqPage() { return <><SiteHeader /><main className="flex-1"><FaqContent /></main><SiteFooter /></>; }

export const metadata = { alternates: { canonical: "/faq" } };
