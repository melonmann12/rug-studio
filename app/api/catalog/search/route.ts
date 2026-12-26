import { NextResponse } from "next/server";
import { getLiveCollections, getLiveProducts } from "@/lib/commerce/catalog";
import { isShopifyMode } from "@/lib/commerce/mode";
import { displayImage, formatMoney, preferredVariant } from "@/lib/commerce/presentation";

export async function GET(request: Request) {
  if (!isShopifyMode) return NextResponse.json({ error: "Live catalog is disabled." }, { status: 404 });
  try {
    const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 100).toLocaleLowerCase() ?? "";
    const [products, collections] = await Promise.all([getLiveProducts(), getLiveCollections()]);
    const matches = query ? products.filter((product) => [product.title, product.description, ...product.collections.map((item) => item.title)].some((text) => text.toLocaleLowerCase().includes(query))).slice(0, 4) : [];
    return NextResponse.json({ products: matches.map((product) => ({ id: product.id, handle: product.handle, title: product.title, image: displayImage(product)?.url ?? null, price: preferredVariant(product) ? formatMoney(preferredVariant(product)!.price) : null })), collections: collections.map(({ id, handle, title }) => ({ id, handle, title })) });
  } catch {
    return NextResponse.json({ error: "Catalog is temporarily unavailable." }, { status: 503 });
  }
}
