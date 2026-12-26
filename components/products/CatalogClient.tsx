"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { CATALOG_PRODUCTS, type CatalogProduct, type Collection } from "@/lib/data/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import { getProductReviewStats } from "@/lib/data/productReviews";
import { useCartStore } from "@/lib/store/useCartStore";
import type { CommerceCollection, CommerceProduct } from "@/lib/commerce/types";
import { LiveCatalogClient } from "./LiveCatalogClient";

const categories = ["All Rugs", "Floral", "Animals", "Abstract", "Bestsellers", "New Arrivals"] as const;
const filters = {
  collection: ["Floral", "Animals", "Abstract"],
  price: ["Under $80", "$80–$100", "Over $100"],
  size: ["Small", "Medium", "Large"],
  shape: ["Organic", "Round", "Rectangle"],
  color: ["Pink", "Green", "Yellow", "Blue", "Purple"],
  availability: ["In stock", "Out of stock"],
} as const;
const sorts = ["Newest", "Bestselling", "Price: Low to High", "Price: High to Low", "Top Rated"] as const;
const pageSize = 8;

function priceOf(product: CatalogProduct) { return Number(product.price.replace(/[^\d.]/g, "")); }

export function CatalogClient({ fixedCollection, liveProducts, liveCollections, fixedCollectionHandle }: { fixedCollection?: Collection; liveProducts?: CommerceProduct[]; liveCollections?: CommerceCollection[]; fixedCollectionHandle?: string }) {
  if (liveProducts) return <LiveCatalogClient products={liveProducts} collections={liveCollections ?? []} fixedCollectionHandle={fixedCollectionHandle} />;
  return <MockCatalogClient fixedCollection={fixedCollection} />;
}

function MockCatalogClient({ fixedCollection }: { fixedCollection?: Collection }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openBag = useCartStore((state) => state.openDrawer);
  const dialogRef = useRef<HTMLElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const category = fixedCollection || search.get("category") || "All Rugs";
  const sort = search.get("sort") || "Newest";
  const page = Math.max(1, Number(search.get("page")) || 1);
  const activeCount = Object.keys(filters).filter((key) => search.has(key)).length;

  useEffect(() => {
    if (search.get("bag") !== "1") return;
    openBag();
    const params = new URLSearchParams(search.toString());
    params.delete("bag");
    router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }, [openBag, pathname, router, search]);

  function update(key: string, value: string) {
    const params = new URLSearchParams(search.toString());
    if (value) params.set(key, value); else params.delete(key);
    if (key !== "page") params.delete("page");
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }
  function clear() {
    const params = new URLSearchParams(search.toString());
    Object.keys(filters).forEach((key) => params.delete(key));
    params.delete("page");
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  useEffect(() => {
    if (!drawerOpen) return;
    const oldOverflow = document.body.style.overflow;
    const trigger = filterButtonRef.current;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
      if (event.key === "Tab" && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener("keydown", onKey); trigger?.focus(); };
  }, [drawerOpen]);

  const products = useMemo(() => {
    const result = CATALOG_PRODUCTS.filter((product) => {
      if (category === "Bestsellers" && !product.bestseller) return false;
      if (category === "New Arrivals" && !product.newArrival) return false;
      if (["Floral", "Animals", "Abstract"].includes(category) && product.collection !== category) return false;
      if (search.get("collection") && product.collection !== search.get("collection")) return false;
      const price = search.get("price");
      const amount = priceOf(product);
      if (price === "Under $80" && amount >= 80) return false;
      if (price === "$80–$100" && (amount < 80 || amount > 100)) return false;
      if (price === "Over $100" && amount <= 100) return false;
      if (search.get("size") && product.size !== search.get("size")) return false;
      if (search.get("shape") && product.shape !== search.get("shape")) return false;
      if (search.get("color") && product.color !== search.get("color")) return false;
      if (search.get("availability") === "In stock" && !product.available) return false;
      if (search.get("availability") === "Out of stock" && product.available) return false;
      return true;
    });
    return result.sort((a, b) => {
      if (sort === "Price: Low to High") return priceOf(a) - priceOf(b);
      if (sort === "Price: High to Low") return priceOf(b) - priceOf(a);
      if (sort === "Top Rated") { const left = getProductReviewStats(a); const right = getProductReviewStats(b); return right.rating - left.rating || right.count - left.count || b.released - a.released; }
      if (sort === "Bestselling") return Number(b.bestseller) - Number(a.bestseller) || b.released - a.released;
      return b.released - a.released;
    });
  }, [search, category, sort]);
  const visible = products.slice(0, page * pageSize);

  return (
    <>
      {!fixedCollection && <section className="border-b border-ink-black bg-electric-blue bg-studio-grid-blue text-white overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pt-section-sm pb-8 relative">
          <p className="font-mono text-mono-sm uppercase mb-gutter-md">SOOSHII / The shop</p>
          <div className="relative min-h-[130px] sm:min-h-[190px] md:min-h-[240px] flex items-center overflow-hidden">
            <h1 className="font-display text-[clamp(3.7rem,13vw,12rem)] leading-[.82] tracking-[-.055em] uppercase relative z-10">Catalog.</h1>
            <Image src="/images/daisy-days.svg" alt="" width={180} height={180} priority className="absolute right-[8%] top-[5%] w-[15%] max-w-44 z-20 pointer-events-none" />
          </div>
          <div className="flex justify-between items-end gap-4 mt-2">
            <p className="font-body text-body-md max-w-[280px]">Soft things for spaces with personality.</p>
            <span className="font-mono text-mono-sm uppercase">Good floors start here ↗</span>
          </div>
        </div>
      </section>}

      <section className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pt-6 pb-section-md w-full">
        {!fixedCollection && <nav aria-label="Collections" className="flex gap-5 overflow-x-auto pb-4 border-b border-light-outline-variant scrollbar-none">
          {categories.map((item) => <button key={item} type="button" onClick={() => update("category", item === "All Rugs" ? "" : item)} aria-current={category === item ? "page" : undefined} className={`shrink-0 px-0 py-2 font-body text-label-lg uppercase border-b transition-colors ${category === item ? "text-electric-blue border-electric-blue" : "text-light-on-surface-variant border-transparent hover:border-electric-blue"}`}>{item}</button>)}
        </nav>}
        <div className="flex items-center justify-between gap-3 py-5 border-b border-light-outline-variant mb-5">
          <div className="flex items-center gap-3">
            <button ref={filterButtonRef} type="button" onClick={() => setDrawerOpen(true)} className="inline-flex items-center gap-2 border-b border-ink-black px-0 py-2.5 font-body text-label-lg uppercase hover:text-light-on-surface-variant transition-colors"><SlidersHorizontal size={15} /> Filter {activeCount > 0 && `(${activeCount})`}</button>
            <span className="font-body text-body-md text-light-on-surface-variant whitespace-nowrap">{products.length} products</span>
          </div>
          <label className="flex items-center gap-2 font-body text-label-lg uppercase"><span className="hidden sm:inline">Sort by</span><select aria-label="Sort products" value={sorts.includes(sort as typeof sorts[number]) ? sort : "Newest"} onChange={(event) => update("sort", event.target.value)} className="bg-transparent border-b border-soft-black py-2 max-w-[155px] sm:max-w-none text-label-lg cursor-pointer">{sorts.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        {activeCount > 0 && <button type="button" onClick={clear} className="font-body text-label-lg underline underline-offset-4 mb-4">Clear filters</button>}
        {visible.length ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-gutter-md md:gap-x-gutter-lg gap-y-8">{visible.map((product) => <ProductCard key={product.id} product={product} collectionLabel={product.collection} available={product.available} />)}</div> : <div className="text-center py-section-lg"><h2 className="font-headline text-display-md">NO RUGS FOUND.</h2><p className="font-body text-body-md mt-3">Try another combination of filters.</p><button onClick={clear} className="mt-5 underline font-body text-label-lg uppercase">Clear filters</button></div>}
        {visible.length < products.length && <div className="flex flex-col items-center gap-3 mt-section-md"><p className="font-body text-body-md">Showing {visible.length} of {products.length}</p><button type="button" onClick={() => update("page", String(page + 1))} className="inline-flex items-center gap-2 border border-ink-black bg-acid-lime px-6 py-3 font-body text-label-lg uppercase hover:text-light-on-surface-variant transition-colors">Load more <ArrowRight size={15} /></button></div>}
      </section>

      {drawerOpen && <div className="fixed inset-0 z-50 flex justify-end"><button type="button" aria-label="Close filters" className="absolute inset-0 bg-soft-black/50" onClick={() => setDrawerOpen(false)} /><aside ref={dialogRef} role="dialog" aria-modal="true" aria-label="Product filters" className="relative w-full max-w-[380px] h-full bg-white flex flex-col "><div className="flex justify-between items-center p-5 border-b border-light-outline-variant"><h2 className="font-headline text-headline-lg uppercase">Filters</h2><button type="button" aria-label="Close filters" onClick={() => setDrawerOpen(false)}><X size={22} /></button></div><div className="overflow-y-auto p-5 flex-1">{Object.entries(filters).map(([key, options]) => <fieldset key={key} className="border-b border-light-outline-variant py-5 first:pt-0"><legend className="font-body text-label-lg uppercase font-bold mb-3">{key === "price" ? "Price range" : key}</legend><div className="flex flex-wrap gap-2">{options.map((option) => <button key={option} type="button" aria-pressed={search.get(key) === option} onClick={() => update(key, search.get(key) === option ? "" : option)} className={`border px-3 py-2 min-h-10 font-body text-body-md ${search.get(key) === option ? "text-electric-blue border-electric-blue" : "text-light-on-surface-variant border-transparent hover:border-electric-blue"}`}>{option}</button>)}</div></fieldset>)}</div><div className="p-5 border-t border-light-outline-variant flex gap-3"><button type="button" onClick={clear} className="border border-soft-black px-4 py-3 font-body text-label-lg uppercase">Clear all</button><button type="button" onClick={() => setDrawerOpen(false)} className="flex-1 bg-electric-blue text-white px-4 py-3 font-body text-label-lg uppercase">Show {products.length} products</button></div></aside></div>}
    </>
  );
}
