import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getLiveCollections, getLiveProducts } from "@/lib/commerce/catalog";
import { isShopifyMode } from "@/lib/commerce/mode";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";
import { COLLECTIONS } from "@/lib/data/collections";
import { isPreviewHost, PUBLIC_PAGES, SITE_ORIGIN } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPreviewHost((await headers()).get("host"))) return [];
  const [products, collections] = isShopifyMode
    ? await Promise.all([getLiveProducts(), getLiveCollections()])
    : [CATALOG_PRODUCTS, COLLECTIONS];
  const paths = [
    ...PUBLIC_PAGES,
    ...products.map((product) => `/products/${encodeURIComponent(product.handle)}`),
    ...collections.map((collection) => `/collections/${encodeURIComponent(collection.handle)}`),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${SITE_ORIGIN}${path}` }));
}
