"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, SlidersHorizontal, X } from "lucide-react";
import type { CommerceCollection, CommerceProduct } from "@/lib/commerce/types";
import { displayImage, preferredVariant } from "@/lib/commerce/presentation";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 8;
const sorts = [
  ["featured", "Featured"], ["title", "Title: A to Z"],
  ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"],
] as const;

function amount(product: CommerceProduct) { return Number(preferredVariant(product)?.price.amount ?? Infinity); }

export function LiveCatalogClient({ products: allProducts, collections, fixedCollectionHandle }: { products: CommerceProduct[]; collections: CommerceCollection[]; fixedCollectionHandle?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openBag = useShopifyCartStore((state) => state.openDrawer);
  useEffect(() => {
    if (search.get("bag") !== "1") return;
    openBag();
    const params = new URLSearchParams(search.toString());
    params.delete("bag");
    router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }, [openBag, pathname, router, search]);
  const collection = fixedCollectionHandle ?? search.get("collection") ?? "";
  const sort = search.get("sort") ?? "featured";
  const page = Math.max(1, Number(search.get("page")) || 1);
  const optionNames = useMemo(() => [...new Set(allProducts.flatMap((product) => product.variants.flatMap((variant) => variant.selectedOptions.map((option) => option.name))))], [allProducts]);
  const optionFilters = optionNames.map((name) => ({ name, values: [...new Set(allProducts.flatMap((product) => product.variants.flatMap((variant) => variant.selectedOptions.filter((option) => option.name === name).map((option) => option.value))))] }));

  function update(key: string, value: string) {
    const params = new URLSearchParams(search.toString());
    if (value) params.set(key, value); else params.delete(key);
    if (key !== "page") params.delete("page");
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }
  function clear() {
    const params = new URLSearchParams(search.toString());
    ["collection", "availability", "minPrice", "maxPrice", ...optionNames.map((name) => `option:${name}`)].forEach((key) => params.delete(key));
    params.delete("page");
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  const filtered = useMemo(() => allProducts.filter((product) => {
    if (collection && !product.collections.some((item) => item.handle === collection)) return false;
    if (search.get("availability") === "in-stock" && !product.availableForSale) return false;
    if (search.get("availability") === "sold-out" && product.availableForSale) return false;
    const min = Number(search.get("minPrice") ?? 0);
    const max = Number(search.get("maxPrice") ?? Infinity);
    if (amount(product) < min || amount(product) > max) return false;
    return optionNames.every((name) => {
      const selected = search.get(`option:${name}`);
      return !selected || product.variants.some((variant) => variant.selectedOptions.some((option) => option.name === name && option.value === selected));
    });
  }).sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : sort === "price-asc" ? amount(a) - amount(b) : sort === "price-desc" ? amount(b) - amount(a) : 0), [allProducts, collection, optionNames, search, sort]);
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const activeCount = [...search.keys()].filter((key) => ["collection", "availability", "minPrice", "maxPrice"].includes(key) || key.startsWith("option:")).length;

  return <>
    {!fixedCollectionHandle && <section className="border-b border-ink-black bg-electric-blue bg-studio-grid-blue text-white overflow-hidden"><div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pt-section-sm pb-8 relative"><p className="font-mono text-mono-sm uppercase mb-gutter-md">SOOSHII / The shop</p><div className="relative min-h-[130px] sm:min-h-[190px] md:min-h-[240px] flex items-center overflow-hidden"><h1 className="font-display text-[clamp(3.7rem,13vw,12rem)] leading-[.82] tracking-[-.055em] uppercase relative z-10">Catalog.</h1>{allProducts[0] && displayImage(allProducts[0]) && <Image src={displayImage(allProducts[0])!.url} alt="" width={180} height={180} priority className="absolute right-[8%] top-[5%] w-[15%] max-w-44 z-20 pointer-events-none" />}</div><div className="flex justify-between items-end gap-4 mt-2"><p className="font-body text-body-md max-w-[280px]">Soft things for spaces with personality.</p><span className="font-mono text-mono-sm uppercase">Good floors start here ↗</span></div></div></section>}
    <section className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin pt-6 pb-section-md w-full">
      {!fixedCollectionHandle && <nav aria-label="Collections" className="flex gap-5 overflow-x-auto pb-4 border-b border-light-outline-variant scrollbar-none"><button type="button" onClick={() => update("collection", "")} aria-current={!collection ? "page" : undefined} className="shrink-0 py-2 font-body text-label-lg uppercase">All Rugs</button>{collections.map((item) => <button key={item.id} type="button" onClick={() => update("collection", item.handle)} aria-current={collection === item.handle ? "page" : undefined} className={`shrink-0 py-2 font-body text-label-lg uppercase border-b ${collection === item.handle ? "text-electric-blue border-electric-blue" : "text-light-on-surface-variant border-transparent hover:border-electric-blue"}`}>{item.title}</button>)}</nav>}
      <div className="flex items-center justify-between gap-3 py-5 border-b border-light-outline-variant mb-5"><div className="flex items-center gap-3"><button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex items-center gap-2 border-b border-ink-black px-0 py-2.5 font-body text-label-lg uppercase"><SlidersHorizontal size={15} /> Filter {activeCount > 0 && `(${activeCount})`}</button><span className="font-body text-body-md text-light-on-surface-variant whitespace-nowrap">{filtered.length} products</span></div><label className="flex items-center gap-2 font-body text-label-lg uppercase"><span className="hidden sm:inline">Sort by</span><select aria-label="Sort products" value={sort} onChange={(event) => update("sort", event.target.value)} className="bg-transparent border-b border-soft-black py-2 max-w-[155px] sm:max-w-none text-label-lg cursor-pointer">{sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
      {activeCount > 0 && <button type="button" onClick={clear} className="font-body text-label-lg underline underline-offset-4 mb-4">Clear filters</button>}
      {visible.length ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-gutter-md md:gap-x-gutter-lg gap-y-8">{visible.map((product) => <ProductCard key={product.id} product={product} collectionLabel={product.collections[0]?.title} />)}</div> : <div className="text-center py-section-lg"><h2 className="font-headline text-display-md">NO RUGS FOUND.</h2><p className="font-body text-body-md mt-3">{fixedCollectionHandle ? "This collection has no products yet." : "Try another combination of filters."}</p>{activeCount > 0 && <button onClick={clear} className="mt-5 underline font-body text-label-lg uppercase">Clear filters</button>}</div>}
      {visible.length < filtered.length && <div className="flex flex-col items-center gap-3 mt-section-md"><p className="font-body text-body-md">Showing {visible.length} of {filtered.length}</p><button type="button" onClick={() => update("page", String(page + 1))} className="inline-flex items-center gap-2 border border-ink-black bg-acid-lime px-6 py-3 font-body text-label-lg uppercase">Load more <ArrowRight size={15} /></button></div>}
    </section>
    {drawerOpen && <div className="fixed inset-0 z-50 flex justify-end"><button type="button" aria-label="Close filters" className="absolute inset-0 bg-soft-black/50" onClick={() => setDrawerOpen(false)} /><aside role="dialog" aria-modal="true" aria-label="Product filters" className="relative w-full max-w-[380px] h-full bg-white flex flex-col"><div className="flex justify-between items-center p-5 border-b border-light-outline-variant"><h2 className="font-headline text-headline-lg uppercase">Filters</h2><button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters"><X size={22} /></button></div><div className="overflow-y-auto p-5 flex-1">
      <fieldset className="border-b border-light-outline-variant py-5"><legend className="font-body text-label-lg uppercase font-bold mb-3">Availability</legend><div className="flex flex-wrap gap-2">{[["in-stock", "In stock"], ["sold-out", "Sold out"]].map(([value, label]) => <button key={value} type="button" aria-pressed={search.get("availability") === value} onClick={() => update("availability", search.get("availability") === value ? "" : value)} className="border px-3 py-2 min-h-10 font-body text-body-md">{label}</button>)}</div></fieldset>
      {optionFilters.map(({ name, values }) => <fieldset key={name} className="border-b border-light-outline-variant py-5"><legend className="font-body text-label-lg uppercase font-bold mb-3">{name}</legend><div className="flex flex-wrap gap-2">{values.map((value) => <button key={value} type="button" aria-pressed={search.get(`option:${name}`) === value} onClick={() => update(`option:${name}`, search.get(`option:${name}`) === value ? "" : value)} className="border px-3 py-2 min-h-10 font-body text-body-md">{value}</button>)}</div></fieldset>)}
      <fieldset className="border-b border-light-outline-variant py-5"><legend className="font-body text-label-lg uppercase font-bold mb-3">Price range</legend><div className="flex gap-2"><input type="number" min="0" placeholder="Min" aria-label="Minimum price" defaultValue={search.get("minPrice") ?? ""} onBlur={(event) => update("minPrice", event.target.value)} className="w-1/2 border p-2" /><input type="number" min="0" placeholder="Max" aria-label="Maximum price" defaultValue={search.get("maxPrice") ?? ""} onBlur={(event) => update("maxPrice", event.target.value)} className="w-1/2 border p-2" /></div></fieldset>
    </div><div className="p-5 border-t border-light-outline-variant flex gap-3"><button type="button" onClick={clear} className="border border-soft-black px-4 py-3 font-body text-label-lg uppercase">Clear all</button><button type="button" onClick={() => setDrawerOpen(false)} className="flex-1 bg-electric-blue text-white px-4 py-3 font-body text-label-lg uppercase">Show {filtered.length} products</button></div></aside></div>}
  </>;
}
