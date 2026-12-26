import type { CommerceAdapter, CommerceCollection, CommerceProduct, Page } from "./types";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";
import { COLLECTIONS } from "@/lib/data/collections";

function money(display: string) {
  return { amount: display.replace(/[^\d.]/g, ""), currencyCode: "USD" };
}

const mockCollections: CommerceCollection[] = COLLECTIONS.map((collection) => ({
  id: `mock:collection:${collection.handle}`,
  handle: collection.handle,
  title: collection.name,
  description: collection.description,
  image: { url: collection.image, width: null, height: null },
}));

const mockProducts: CommerceProduct[] = CATALOG_PRODUCTS.map((item) => ({
  id: `mock:product:${item.handle}`,
  handle: item.handle,
  title: item.title,
  description: item.shortDescription,
  availableForSale: item.available,
  collections: mockCollections.filter((collection) => collection.title === item.collection)
    .map(({ id, handle, title }) => ({ id, handle, title })),
  media: item.galleryImages.map((image, index) => ({
    id: `mock:media:${item.handle}:${index}`,
    type: "IMAGE" as const,
    alt: image.alt,
    image: { url: image.src, width: null, height: null },
    sources: [],
    originUrl: null,
  })),
  variants: [{
    id: `mock:variant:${item.handle}:${item.size}`,
    title: item.size,
    selectedOptions: [{ name: "Size", value: item.size }],
    price: money(item.price),
    compareAtPrice: item.compareAtPrice ? money(item.compareAtPrice) : null,
    availableForSale: item.available,
    quantityAvailable: null,
    image: { url: item.imageSrc, width: null, height: null },
  }],
}));

function slicePage<T>(items: T[], first = 50, after?: string): Page<T> {
  if (!Number.isInteger(first) || first < 1 || first > 250) throw new RangeError("Page size must be between 1 and 250.");
  const start = after === undefined ? 0 : Number(after);
  if (!Number.isInteger(start) || start < 0) throw new RangeError("Invalid cursor.");
  const end = start + first;
  return { items: items.slice(start, end), nextCursor: end < items.length ? String(end) : null };
}

export const mockCommerceAdapter: CommerceAdapter = {
  async listProducts(options = {}) { return slicePage(mockProducts, options.first, options.after); },
  async getProduct(handle) { return mockProducts.find((item) => item.handle === handle) ?? null; },
  async listCollections(options = {}) { return slicePage(mockCollections, options.first, options.after); },
};
