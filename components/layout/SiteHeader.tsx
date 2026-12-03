"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { PRIMARY_NAV_LINKS, UTILITY_NAV_LINKS } from "@/lib/data/homepage";
import { useCartStore, cartCount } from "@/lib/store/useCartStore";
import { SearchOverlay } from "@/components/search/SearchOverlay";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const bagCount = useCartStore((state) => cartCount(state.lines));
  const openDrawer = useCartStore((state) => state.openDrawer);

  return (
    <header className="w-full bg-warm-cream border-b border-light-outline-variant relative z-40">
      <div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin py-3.5 flex items-center justify-between gap-gutter-lg">
        <Link
          href="/"
          className="font-headline text-title-lg text-soft-black tracking-tight shrink-0"
        >
          rug studio.
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-gutter-xl"
        >
          {PRIMARY_NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors duration-150 ease-state-change"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-md md:gap-gutter-lg shrink-0">
          {UTILITY_NAV_LINKS.map((link) => link.label === "SEARCH" ? <button key={link.label} type="button" onClick={() => setSearchOpen(true)} className="hidden sm:inline-flex font-body text-label-lg text-soft-black uppercase hover:text-light-secondary">SEARCH</button> : (
            <Link
              key={link.label}
              href={link.href}
              className="hidden sm:inline-flex font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors duration-150 ease-state-change"
            >
              {link.label}
            </Link>
          ))}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Shopping bag with ${bagCount} items`}
            className="font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors duration-150 ease-state-change tabular-nums"
          >
            BAG ({bagCount})
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 text-soft-black hover:text-light-secondary transition-colors duration-150"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-light-outline-variant bg-warm-cream px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md"
        >
          {PRIMARY_NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="font-body text-label-lg text-soft-black uppercase py-gutter-xs hover:text-light-secondary transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center gap-gutter-lg">
            {UTILITY_NAV_LINKS.map((link) => link.label === "SEARCH" ? <button key={link.label} type="button" onClick={() => { setSearchOpen(true); setMobileMenuOpen(false); }} className="font-body text-label-lg text-soft-black uppercase text-left">SEARCH</button> : (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-body text-label-lg text-soft-black uppercase hover:text-light-secondary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <SearchOverlay open={searchOpen} close={closeSearch} />
    </header>
  );
}

