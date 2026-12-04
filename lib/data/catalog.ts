import { FRESH_DROPS_PRODUCTS, SALE_ITEMS } from "@/lib/data/homepage";
import type { ProductItem } from "@/lib/types/store";
import { PRODUCT_EDITORIAL, SALE_ABOUT_COPY, type ProductEditorialCopy } from "@/lib/data/productEditorial";

export type Collection = "Floral" | "Animals" | "Abstract";
export type CatalogProduct = ProductItem & {
  compareAtPrice: string;
  editorial: ProductEditorialCopy;
  collection: Collection;
  size: "Small" | "Medium" | "Large";
  shape: "Organic" | "Round" | "Rectangle";
  color: "Pink" | "Green" | "Yellow" | "Blue" | "Purple";
  available: boolean;
  bestseller: boolean;
  newArrival: boolean;
  released: number;
};

// Temporary comparison prices for layout review; replace with verified prices before launch.
const details: Record<string, Pick<CatalogProduct, "compareAtPrice" | "collection" | "size" | "shape" | "color" | "available" | "bestseller" | "newArrival" | "released">> = {
  "daisy-days": { compareAtPrice: "$119.00", collection: "Floral", size: "Small", shape: "Organic", color: "Green", available: true, bestseller: true, newArrival: true, released: 12 },
  "wild-thing": { compareAtPrice: "$169.00", collection: "Animals", size: "Medium", shape: "Organic", color: "Pink", available: true, bestseller: true, newArrival: true, released: 11 },
  "color-play": { compareAtPrice: "$129.00", collection: "Abstract", size: "Medium", shape: "Organic", color: "Purple", available: true, bestseller: false, newArrival: true, released: 10 },
  "cozy-cat": { compareAtPrice: "$159.00", collection: "Animals", size: "Small", shape: "Organic", color: "Yellow", available: true, bestseller: true, newArrival: true, released: 9 },
  "daydream-cloud": { compareAtPrice: "$99.00", collection: "Abstract", size: "Medium", shape: "Organic", color: "Blue", available: true, bestseller: false, newArrival: false, released: 8 },
  "wavy-checker": { compareAtPrice: "$110.00", collection: "Abstract", size: "Large", shape: "Rectangle", color: "Purple", available: true, bestseller: true, newArrival: false, released: 7 },
  "tea-time-tuft": { compareAtPrice: "$99.00", collection: "Floral", size: "Small", shape: "Round", color: "Pink", available: true, bestseller: false, newArrival: false, released: 6 },
  "sunny-tiger": { compareAtPrice: "$128.00", collection: "Animals", size: "Large", shape: "Organic", color: "Yellow", available: true, bestseller: true, newArrival: false, released: 5 },
  "berry-sweet": { compareAtPrice: "$99.00", collection: "Floral", size: "Small", shape: "Organic", color: "Pink", available: true, bestseller: false, newArrival: false, released: 4 },
  "hypno-swirl": { compareAtPrice: "$109.00", collection: "Abstract", size: "Medium", shape: "Round", color: "Purple", available: true, bestseller: false, newArrival: false, released: 3 },
  "tulip-arch": { compareAtPrice: "$111.00", collection: "Floral", size: "Large", shape: "Rectangle", color: "Green", available: true, bestseller: false, newArrival: false, released: 2 },
  "happy-frog": { compareAtPrice: "$89.00", collection: "Animals", size: "Medium", shape: "Organic", color: "Green", available: false, bestseller: false, newArrival: false, released: 1 },
};

const saleProducts: ProductItem[] = SALE_ITEMS.map((item, index) => {
  const handle = item.imageSrc.split("/").pop()!.replace(".svg", "");
  return {
    id: item.id,
    handle,
    title: item.title,
    price: item.price,
    rating: [4.8, 4.9, 4.7, 5, 4.8, 4.6, 4.9, 4.7][index],
    reviewCount: [12, 29, 8, 36, 14, 11, 17, 9][index],
    shortDescription: `${item.title} is a colorful hand-tufted wool rug made for happy spaces.`,
    aboutHeading: SALE_ABOUT_COPY[handle].heading,
    aboutBody: SALE_ABOUT_COPY[handle].body,
    aboutImageSrc: "/images/lifestyle-sky-rugs.svg",
    aboutImageAlt: "Colorful handmade rugs styled outdoors",
    imageSrc: item.imageSrc,
    imageAlt: item.imageAlt,
    galleryImages: [{ src: item.imageSrc, alt: item.imageAlt }, { src: "/images/lifestyle-sky-rugs.svg", alt: "Rugs styled outdoors" }],
    accordions: FRESH_DROPS_PRODUCTS[0].accordions,
  };
});

export const CATALOG_PRODUCTS: CatalogProduct[] = [...FRESH_DROPS_PRODUCTS, ...saleProducts].map((product) => ({
  ...product,
  ...details[product.handle],
  editorial: PRODUCT_EDITORIAL[product.handle],
}));

export function getCatalogProduct(handle: string) {
  return CATALOG_PRODUCTS.find((product) => product.handle === handle);
}

export function getRelatedProducts(product: CatalogProduct, limit = 4): CatalogProduct[] {
  const relevance = (candidate: CatalogProduct) =>
    Number(candidate.collection === product.collection) * 4 +
    Number(candidate.color === product.color) * 2 +
    Number(candidate.shape === product.shape);
  return CATALOG_PRODUCTS.filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => relevance(b) - relevance(a) || b.released - a.released)
    .slice(0, limit);
}
