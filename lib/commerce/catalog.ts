import "server-only";
import { cacheLife } from "next/cache";
import { getCommerceAdapter } from "./adapter";
import type { CommerceCollection, CommerceProduct, Page } from "./types";
import { inventoryQuantityEnabled } from "./shopify/inventory-policy";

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

export function getLiveProducts(): Promise<CommerceProduct[]> {
  return getLiveProductsCached(process.env.SHOPIFY_STORE_DOMAIN ?? "", inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY));
}

async function getLiveProductsCached(domain: string, readInventoryQuantity: boolean): Promise<CommerceProduct[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return allPages((after) => getCommerceAdapter("shopify").listProducts({ first: 50, after, readInventoryQuantity }));
}

export function getLiveCollections(): Promise<CommerceCollection[]> {
  return getLiveCollectionsCached(process.env.SHOPIFY_STORE_DOMAIN ?? "");
}

async function getLiveCollectionsCached(domain: string): Promise<CommerceCollection[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return allPages((after) => getCommerceAdapter("shopify").listCollections({ first: 50, after }));
}

export function getLiveProduct(handle: string): Promise<CommerceProduct | null> {
  return getLiveProductCached(handle, process.env.SHOPIFY_STORE_DOMAIN ?? "", inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY));
}

async function getLiveProductCached(handle: string, domain: string, readInventoryQuantity: boolean): Promise<CommerceProduct | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  requireDomain(domain);
  return getCommerceAdapter("shopify").getProduct(handle, { readInventoryQuantity });
}
