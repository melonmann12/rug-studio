"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import type { CommerceProduct } from "@/lib/commerce/types";
import { preferredVariant } from "@/lib/commerce/presentation";
import { ProductCard } from "@/components/products/ProductCard";
import { consentChoice, trackMeta } from "@/lib/analytics/meta";

export function LiveSearchResults({ products }: { products: CommerceProduct[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const query = params.get("q")?.trim() ?? "";
  const trackedQuery = useRef("");
  useEffect(() => {
    const send = () => {
      if (consentChoice() !== true || !query || trackedQuery.current === query) return;
      trackedQuery.current = query;
      trackMeta("Search", { search_string: query });
    };
    send();
    window.addEventListener("sooshii:consent", send);
    return () => window.removeEventListener("sooshii:consent", send);
  }, [query]);
  const [draft, setDraft] = useState({ query, value: query });
  const inputValue = draft.query === query ? draft.value : query;
  const sort = params.get("sort") ?? "relevance";
  const matches = query ? products.filter((product) => [product.title, product.description, product.handle, ...product.collections.map((item) => item.title), ...product.variants.flatMap((variant) => variant.selectedOptions.map((option) => option.value))].some((text) => text.toLocaleLowerCase().includes(query.toLocaleLowerCase()))) : [];
  const results = matches.sort((a, b) => {
    const left = Number(preferredVariant(a)?.price.amount ?? Infinity);
    const right = Number(preferredVariant(b)?.price.amount ?? Infinity);
    return sort === "price-asc" ? left - right : sort === "price-desc" ? right - left : sort === "title" ? a.title.localeCompare(b.title) : 0;
  });
  return <div className="max-w-[1360px] mx-auto px-page-margin-mobile md:px-page-margin py-9 md:py-14"><p className="font-mono text-mono-sm uppercase mb-3">The shop / Search</p><h1 className="font-headline text-display-lg uppercase">Search the studio.</h1><form onSubmit={(event) => { event.preventDefault(); router.push(`/search?q=${encodeURIComponent(inputValue.trim())}`); }} className="flex border-b-2 border-ink-black mt-6 max-w-xl"><input aria-label="Search products" value={inputValue} onChange={(event) => setDraft({ query, value: event.target.value })} className="bg-transparent flex-1 min-w-0 py-3 font-body text-body-lg outline-none" placeholder="Search rugs" /><button className="font-body text-label-lg uppercase px-3">Search</button></form>{query ? <><div className="flex justify-between items-center gap-3 my-6"><p className="font-body text-body-md">{results.length} results for “{query}”</p><select aria-label="Sort results" value={sort} onChange={(event) => { const next = new URLSearchParams(params.toString()); next.set("sort", event.target.value); router.replace(`/search?${next}`); }} className="bg-transparent border-b border-soft-black py-2 font-body text-label-lg"><option value="relevance">Relevance</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="title">Title: A to Z</option></select></div>{results.length ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 gap-y-8">{results.map((product) => <ProductCard key={product.id} product={product} collectionLabel={product.collections[0]?.title} />)}</div> : <div className="py-section-md"><h2 className="font-headline text-headline-lg uppercase">No rugs found.</h2><p className="font-body text-body-md mt-2">Try a product or collection name.</p><Link href="/products" className="inline-block mt-5 underline font-body text-label-lg uppercase">Browse all rugs</Link></div>}</> : <p className="font-body text-body-md mt-6">Search the live catalog.</p>}</div>;
}
