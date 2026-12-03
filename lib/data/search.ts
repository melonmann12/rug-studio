import { CATALOG_PRODUCTS } from "@/lib/data/catalog";
export function searchProducts(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return CATALOG_PRODUCTS.filter((product) => {
    const text = [product.title, product.shortDescription, product.collection, product.size, product.shape, product.color, product.aboutBody].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
