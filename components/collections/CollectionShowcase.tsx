"use client";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { COLLECTIONS } from "@/lib/data/collections";
export function CollectionShowcase() {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => rail.current?.scrollBy({ left: direction * 320, behavior: "smooth" });
  return <section id="our-collections" className="py-section-md border-t border-light-outline-variant"><div className="max-w-[1120px] mx-auto px-gutter-lg md:px-page-margin"><div className="flex items-end justify-between gap-4 mb-5"><div><p className="font-mono text-mono-sm uppercase mb-2">01 / Find your mood</p><h2 className="font-headline text-display-lg uppercase">Our collections.</h2></div><div className="flex gap-2"><button type="button" aria-label="Previous collections" onClick={() => move(-1)} className="border border-soft-black p-3"><ArrowLeft size={17} /></button><button type="button" aria-label="Next collections" onClick={() => move(1)} className="border border-soft-black p-3"><ArrowRight size={17} /></button></div></div><div ref={rail} className="flex gap-gutter-lg overflow-x-auto snap-x snap-mandatory pb-4">{COLLECTIONS.map((collection, index) => <Link key={collection.handle} href={`/collections/${collection.handle}`} className={`group shrink-0 snap-start w-[min(78vw,320px)] ${collection.accent} p-5 min-h-[360px] flex flex-col`}><div className="flex justify-between font-mono text-mono-sm uppercase"><span>0{index + 1} / {collection.name}</span><ArrowRight size={16} /></div><Image src={collection.image} alt={`${collection.name} rug`} width={250} height={250} className="h-56 w-full object-contain group-hover:scale-105 transition-transform motion-reduce:transition-none" /><div className="mt-auto"><h3 className="font-headline text-display-md uppercase">{collection.name}</h3><p className="font-body text-body-md mt-2">{collection.description}</p></div></Link>)}</div></div></section>;
}
