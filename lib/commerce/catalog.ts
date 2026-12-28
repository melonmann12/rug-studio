import "server-only";
import { cacheLife } from "next/cache";
import { getCommerceAdapter } from "./adapter";
import type { CommerceCollection, CommerceProduct, Page } from "./types";
import { inventoryQuantityEnabled } from "./shopify/inventory-policy";
import { availableCountries, resolveCountry } from "./shopify/market";

async function currentCountry() {
  return resolveCountry(undefined, await availableCountries());
}

async function allPages<T>(read: (after?: string) => Promise<Page<T>>): Promise<T[]> {
  const items: T[] = [];
  const cursors = new Set<string>();
  let after: string | undefined;
  do {
    const page = await read(after);
    items.push(...page.items);
    after = page.nextCursor ?? undefined;
    if (after) {
      if (cursors.has(after)) throw new Error("Shopify returned a repeated pagination cursor.");
      cursors.add(after);
    }
  } while (after);
  return items;
}

function requireDomain(domain: string) {
  if (!domain) throw new Error("Shopify store domain is not configured.");
}

export async function getLiveProducts(): Promise<CommerceProduct[]> {
  return getLiveProductsCached(process.env.SHOPIFY_STORE_DOMAIN ?? "", inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY), await currentCountry());
}

async function getLiveProductsCached(domain: string, readInventoryQuantity: boolean, country: string): Promise<CommerceProduct[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return allPages((after) => getCommerceAdapter("shopify").listProducts({ first: 50, after, readInventoryQuantity, country }));
}

export async function getLiveCollections(): Promise<CommerceCollection[]> {
  return getLiveCollectionsCached(process.env.SHOPIFY_STORE_DOMAIN ?? "", await currentCountry());
}

async function getLiveCollectionsCached(domain: string, country: string): Promise<CommerceCollection[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return allPages((after) => getCommerceAdapter("shopify").listCollections({ first: 50, after, country }));
}

export async function getLiveProduct(handle: string): Promise<CommerceProduct | null> {
  return getLiveProductCached(handle, process.env.SHOPIFY_STORE_DOMAIN ?? "", inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY), await currentCountry());
}

async function getLiveProductCached(handle: string, domain: string, readInventoryQuantity: boolean, country: string): Promise<CommerceProduct | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return getCommerceAdapter("shopify").getProduct(handle, { readInventoryQuantity, country });
}
