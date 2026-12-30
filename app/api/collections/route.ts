import { NextResponse } from "next/server";
import { getLiveCollections } from "@/lib/commerce/catalog";
import { isShopifyMode } from "@/lib/commerce/mode";

export async function GET() {
  if (!isShopifyMode) return NextResponse.json({ collections: [] });
  try {
    const collections = await getLiveCollections();
    return NextResponse.json({ collections: collections.map(({ handle, title }) => ({ handle, title })) });
  } catch {
    return NextResponse.json({ collections: [] }, { status: 503 });
  }
}
