import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SearchResults } from "@/components/search/SearchResults";
export default function SearchPage() { return <><SiteHeader /><main className="flex-1"><Suspense fallback={<div className="min-h-80" />}><SearchResults /></Suspense></main><SiteFooter /></>; }
