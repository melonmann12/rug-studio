"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { searchProducts } from "@/lib/data/search";
import { COLLECTIONS } from "@/lib/data/collections";
import { isShopifyMode } from "@/lib/commerce/mode";
import { LiveSearchOverlay } from "./LiveSearchOverlay";
export function SearchOverlay({ open, close }: { open: boolean; close: () => void }) { return isShopifyMode ? <LiveSearchOverlay open={open} close={close} /> : <MockSearchOverlay open={open} close={close} />; }
function MockSearchOverlay({ open, close }: { open: boolean; close: () => void }) {
  const [query, setQuery] = useState("");
  const [deferred, setDeferred] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => { const timer = setTimeout(() => setDeferred(query), 180); return () => clearTimeout(timer); }, [query]);
  useEffect(() => { if (!open) return; const old = document.body.style.overflow; const previousFocus = document.activeElement as HTMLElement; document.body.style.overflow = "hidden"; input.current?.focus(); const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); if (event.key === "Tab" && dialog.current) { const items = [...dialog.current.querySelectorAll<HTMLElement>("button,a,input")]; if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); } else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); } } }; window.addEventListener("keydown", onKey); return () => { document.body.style.overflow = old; window.removeEventListener("keydown", onKey); previousFocus?.focus(); }; }, [open, close]);
  if (!open) return null;
  const matches = searchProducts(deferred).slice(0, 4);
  return <div className="fixed inset-0 z-50 bg-soft-black/40" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><div ref={dialog} role="dialog" aria-modal="true" aria-label="Search the shop" className="bg-white text-ink-black max-w-[720px] mx-auto mt-0 sm:mt-[8vh] p-5 sm:p-7 max-h-[90vh] overflow-y-auto"><div className="flex justify-between items-center"><h2 className="font-headline text-headline-lg uppercase">Search the shop</h2><button type="button" onClick={close} aria-label="Close search" className="p-2"><X size={20} /></button></div><form onSubmit={(event) => { event.preventDefault(); router.push(`/search?q=${encodeURIComponent(query.trim())}`); close(); }} className="flex items-center border-b-2 border-soft-black mt-5"><Search size={20} /><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search products" placeholder="What are you looking for?" className="flex-1 min-w-0 bg-transparent px-3 py-3 font-body text-body-lg outline-none" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="p-2"><X size={17} /></button>}<button type="submit" className="font-body text-label-lg uppercase px-2">Search</button></form>{deferred ? <div className="mt-6"><p className="font-mono text-mono-sm uppercase mb-3">Products</p>{matches.length ? matches.map((product) => <Link key={product.id} href={`/products/${product.handle}`} onClick={close} className="flex items-center gap-4 border-t border-light-outline-variant py-2"><Image src={product.imageSrc} alt="" width={56} height={56} className="bg-neutral-surface object-contain w-14 h-14" /><span className="font-body text-body-md uppercase flex-1">{product.title}</span><span className="font-body text-body-md">{product.price}</span></Link>) : <p className="font-body text-body-md">No matching rugs yet.</p>}<Link href={`/search?q=${encodeURIComponent(deferred)}`} onClick={close} className="inline-block mt-4 font-body text-label-lg uppercase underline underline-offset-4">View all results →</Link></div> : <div className="mt-6"><p className="font-mono text-mono-sm uppercase mb-3">Explore collections</p><div className="flex flex-wrap gap-2">{COLLECTIONS.map((item) => <Link key={item.handle} href={`/collections/${item.handle}`} onClick={close} className="border border-ink-black bg-neutral-surface px-3 py-2 font-body text-label-lg uppercase hover:bg-acid-lime">{item.name}</Link>)}</div></div>}</div></div>;
}
