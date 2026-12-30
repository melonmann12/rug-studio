"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { PRIMARY_NAV_LINKS } from "@/lib/data/homepage";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import { useCartStore, cartCount } from "@/lib/store/useCartStore";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { isShopifyMode } from "@/lib/commerce/mode";
import { COLLECTIONS } from "@/lib/data/collections";
import { startHeaderCollectionsRequest, type HeaderCollection } from "@/lib/commerce/header-collections";

export function SiteHeader({ integrated = false }: { integrated?: boolean }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [desktopCollectionsOpen, setDesktopCollectionsOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);
  const [collections, setCollections] = useState<HeaderCollection[]>(
    isShopifyMode ? [] : COLLECTIONS.map(({ handle, name }) => ({ handle, title: name })),
  );
  const collectionsLinkRef = useRef<HTMLAnchorElement>(null);
  const suppressCollectionsFocus = useRef(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const bagCount = useCartStore((state) => cartCount(state.lines));
  const openDrawer = useCartStore((state) => state.openDrawer);
  const liveCount = useShopifyCartStore((state) => state.cart?.totalQuantity ?? 0);
  const openLiveDrawer = useShopifyCartStore((state) => state.openDrawer);

  useEffect(() => {
    if (!isShopifyMode) return;
    return startHeaderCollectionsRequest(setCollections, (error) => {
      console.error("Unable to load Shopify collections.", error);
    });
  }, []);

  return <header className={`relative z-40 w-full ${integrated ? "text-white" : "border-b border-neutral-surface bg-white text-electric-blue"}`}>
    <div className={`mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-page-margin-mobile md:px-page-margin ${integrated ? "py-4 md:pt-6 md:pb-4" : "py-3 md:py-4"}`}>
      <Link href="/" className="shrink-0 font-headline text-[22px] leading-none uppercase tracking-[-.04em] md:text-2xl">SOOSHII</Link>
      <nav aria-label="Primary navigation" className={`hidden items-center gap-1 rounded-full border px-4 py-1 lg:flex ${integrated ? "border-white/50" : "border-electric-blue"}`}>
        {PRIMARY_NAV_LINKS.map(link => link.href === "/collections" && collections.length ? <div key={link.href} className="relative flex items-center" onMouseEnter={() => setDesktopCollectionsOpen(true)} onMouseLeave={() => setDesktopCollectionsOpen(false)} onFocusCapture={() => { if (!suppressCollectionsFocus.current) setDesktopCollectionsOpen(true); }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDesktopCollectionsOpen(false); }} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); suppressCollectionsFocus.current = true; setDesktopCollectionsOpen(false); collectionsLinkRef.current?.focus(); queueMicrotask(() => { suppressCollectionsFocus.current = false; }); } }}>
          <Link ref={collectionsLinkRef} href={link.href} className={`rounded-full py-2 pl-3 pr-1 text-label-sm uppercase transition-colors ${integrated ? "hover:bg-acid-lime hover:text-ink-black" : "hover:bg-electric-blue hover:text-white"}`}>{link.label}</Link>
          <button type="button" aria-label="Show collections" aria-expanded={desktopCollectionsOpen} aria-controls="desktop-collections-submenu" onClick={() => setDesktopCollectionsOpen(true)} className="flex h-8 w-7 items-center justify-center rounded-full"><ChevronDown size={14} aria-hidden="true" /></button>
          {desktopCollectionsOpen && <ul id="desktop-collections-submenu" className={`absolute left-0 top-full z-50 min-w-44 border p-2 shadow-lg ${integrated ? "border-white/50 bg-electric-blue text-white" : "border-electric-blue bg-white text-electric-blue"}`}>
            {collections.map((collection) => <li key={collection.handle}><Link href={`/collections/${collection.handle}`} onClick={() => setDesktopCollectionsOpen(false)} className={`block px-3 py-2 text-label-sm uppercase ${integrated ? "hover:bg-acid-lime hover:text-ink-black" : "hover:bg-electric-blue hover:text-white"}`}>{collection.title}</Link></li>)}
          </ul>}
        </div> : <Link key={link.href} href={link.href} className={`rounded-full px-3 py-2 text-label-sm uppercase transition-colors ${integrated ? "hover:bg-acid-lime hover:text-ink-black" : "hover:bg-electric-blue hover:text-white"}`}>{link.label}</Link>)}
      </nav>
      <div className="flex shrink-0 items-center gap-3 md:gap-4">
        <button type="button" onClick={() => setSearchOpen(true)} className={`hidden text-label-sm uppercase sm:block ${integrated ? "hover:text-acid-lime" : "hover:text-ink-black"}`}>Search</button>
        <button type="button" onClick={isShopifyMode ? openLiveDrawer : openDrawer} aria-label={`Shopping bag with ${isShopifyMode ? liveCount : bagCount} items`} className={`rounded-full px-4 py-2 text-label-sm uppercase tabular-nums transition-colors ${integrated ? "bg-white text-ink-black hover:bg-acid-lime" : "bg-electric-blue text-white hover:bg-ink-black"}`}>Bag ({isShopifyMode ? liveCount : bagCount})</button>
        <button type="button" onClick={() => setMobileMenuOpen(open => !open)} aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} className="flex h-10 w-10 items-center justify-center lg:hidden">{mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}</button>
      </div>
    </div>
    {mobileMenuOpen && <nav aria-label="Mobile navigation" className={`border-t px-page-margin-mobile py-3 lg:hidden ${integrated ? "border-white/30 bg-electric-blue" : "border-neutral-surface bg-white"}`}>
      {PRIMARY_NAV_LINKS.map(link => link.href === "/collections" && collections.length ? <div key={link.href} className={`border-b ${integrated ? "border-white/20" : "border-neutral-surface"}`}>
        <div className="flex items-center justify-between"><Link href={link.href} onClick={() => setMobileMenuOpen(false)} className="flex-1 py-3 text-label-lg uppercase">{link.label}</Link><button type="button" aria-label="Expand collections" aria-expanded={mobileCollectionsOpen} aria-controls="mobile-collections-submenu" onClick={() => setMobileCollectionsOpen((open) => !open)} className="flex h-11 w-11 items-center justify-center"><ChevronDown size={18} className={mobileCollectionsOpen ? "rotate-180" : ""} aria-hidden="true" /></button></div>
        {mobileCollectionsOpen && <ul id="mobile-collections-submenu" className="pb-2 pl-4">{collections.map((collection) => <li key={collection.handle}><Link href={`/collections/${collection.handle}`} onClick={() => { setMobileMenuOpen(false); setMobileCollectionsOpen(false); }} className="block py-2 text-label-lg uppercase">{collection.title}</Link></li>)}</ul>}
      </div> : <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} className={`block border-b py-3 text-label-lg uppercase ${integrated ? "border-white/20" : "border-neutral-surface"}`}>{link.label}</Link>)}
      <button type="button" onClick={() => { setSearchOpen(true); setMobileMenuOpen(false); }} className="block py-3 text-label-lg uppercase">Search</button>
    </nav>}
    <SearchOverlay open={searchOpen} close={closeSearch} />
  </header>;
}
