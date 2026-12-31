import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { COLLECTIONS } from "@/lib/data/collections";
import { Suspense } from "react";
import { isShopifyMode } from "@/lib/commerce/mode";
import { getLiveCollections } from "@/lib/commerce/catalog";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { showCollectionsLanding } from "@/lib/config/storefront-visibility";

const colors = ["bg-lavender", "bg-hot-pink", "bg-electric-blue text-white"];
export default function CollectionsPage() {
  if (!showCollectionsLanding) redirect("/products");
  if (isShopifyMode) return <><SiteHeader /><main className="flex-1"><section className="border-b border-ink-black bg-neutral-surface bg-studio-grid-light"><div className="mx-auto max-w-[1360px] px-page-margin-mobile py-12 md:px-page-margin md:py-20"><p className="font-mono text-mono-sm uppercase">SOOSHII / Explore</p><h1 className="mt-4 font-headline text-display-xl uppercase">Find your<br />floor mood.</h1><p className="mt-6 max-w-lg text-body-lg">Color, shape, and soft texture for every kind of room. Follow the feeling that fits yours.</p></div></section><Suspense fallback={<div className="min-h-80 bg-neutral-surface animate-pulse" aria-label="Loading collections" />}><LiveCollections /></Suspense></main><SiteFooter /></>;
  return <><SiteHeader /><main className="flex-1">
    <section className="border-b border-ink-black bg-neutral-surface bg-studio-grid-light"><div className="mx-auto max-w-[1360px] px-page-margin-mobile py-12 md:px-page-margin md:py-20"><p className="font-mono text-mono-sm uppercase">SOOSHII / Explore</p><h1 className="mt-4 font-headline text-display-xl uppercase">Find your<br />floor mood.</h1><p className="mt-6 max-w-lg text-body-lg">Color, shape, and soft texture for every kind of room. Follow the feeling that fits yours.</p></div></section>
    <section className="mx-auto max-w-[1360px] px-page-margin-mobile py-12 md:px-page-margin md:py-20"><div className="mb-7 flex items-end justify-between border-b border-ink-black pb-4"><h2 className="font-headline text-display-md uppercase">Collections.</h2><span className="font-mono text-mono-sm">01 / 03</span></div><div className="grid gap-4 lg:grid-cols-12 lg:gap-6">{COLLECTIONS.map((collection,index)=><Link key={collection.handle} href={`/collections/${collection.handle}`} className={`group flex flex-col border border-ink-black p-5 transition-colors hover:bg-acid-lime hover:text-ink-black ${colors[index]} ${index===0 ? "lg:col-span-5" : index===1 ? "lg:col-span-7" : "lg:col-span-12"}`}><div className="flex items-start justify-between gap-4"><div><p className="font-mono text-mono-sm uppercase">0{index+1} / The collection</p><h3 className="mt-3 font-headline text-display-md uppercase">{collection.name}</h3></div><ArrowUpRight size={24} /></div><div className="my-6 flex min-h-56 flex-1 items-center justify-center border border-ink-black bg-white p-4"><Image src={collection.image} alt={`${collection.name} rug artwork`} width={420} height={320} className="h-56 w-full object-contain transition-transform group-hover:scale-[1.03]" /></div><p className="max-w-md text-body-md">{collection.description}</p></Link>)}</div></section>
    <section className="border-t border-ink-black bg-vermilion py-9 md:py-14"><div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-page-margin-mobile md:flex-row md:items-end md:justify-between md:px-page-margin"><div><p className="font-mono text-mono-sm uppercase">Make it yours</p><h2 className="mt-3 font-headline text-display-lg uppercase">Your floor has a story.</h2></div><Link href="/custom-rugs" className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full border border-ink-black bg-acid-lime px-7 py-3 text-label-lg uppercase hover:bg-ink-black hover:text-white">Explore custom rugs <ArrowUpRight size={17}/></Link></div></section>
  </main><SiteFooter /></>;
}

async function LiveCollections() {
  await connection();
  const collections = await getLiveCollections();
  return <section className="mx-auto max-w-[1360px] px-page-margin-mobile py-12 md:px-page-margin md:py-20"><div className="mb-7 flex items-end justify-between border-b border-ink-black pb-4"><h2 className="font-headline text-display-md uppercase">Collections.</h2><span className="font-mono text-mono-sm">{String(collections.length).padStart(2, "0")} collections</span></div>{collections.length ? <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">{collections.map((collection, index) => <Link key={collection.id} href={`/collections/${collection.handle}`} className={`group flex flex-col border border-ink-black p-5 transition-colors hover:bg-acid-lime hover:text-ink-black ${colors[index % colors.length]} ${index % 3 === 0 ? "lg:col-span-5" : index % 3 === 1 ? "lg:col-span-7" : "lg:col-span-12"}`}><div className="flex items-start justify-between gap-4"><div><p className="font-mono text-mono-sm uppercase">{String(index + 1).padStart(2, "0")} / The collection</p><h3 className="mt-3 font-headline text-display-md uppercase">{collection.title}</h3></div><ArrowUpRight size={24} /></div><div className="my-6 flex min-h-56 flex-1 items-center justify-center border border-ink-black bg-white p-4">{collection.image ? <Image src={collection.image.url} alt={collection.title} width={420} height={320} className="h-56 w-full object-contain" /> : <span className="font-mono text-mono-sm uppercase text-ink-black">Image coming soon</span>}</div>{collection.description && <p className="max-w-md text-body-md">{collection.description}</p>}</Link>)}</div> : <p className="font-body text-body-md">No collections are available yet.</p>}</section>;
}

export const metadata = { alternates: { canonical: "/collections" } };
