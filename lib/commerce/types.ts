export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ProductMedia {
  id: string;
  type: "IMAGE" | "VIDEO" | "EXTERNAL_VIDEO" | "MODEL_3D";
  alt: string | null;
  image: { url: string; width: number | null; height: number | null } | null;
  sources: { url: string; mimeType: string }[];
  originUrl: string | null;
}

export interface CommerceVariant {
  id: string;
  title: string;
  selectedOptions: { name: string; value: string }[];
  price: Money;
  compareAtPrice: Money | null;
  availableForSale: boolean;
  quantityAvailable: number | null;
  image: ProductMedia["image"];
  dimensions?: string | null;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface CommerceProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  dimensions?: string | null;
  specifications?: ProductSpecification[];
  availableForSale: boolean;
  collections: { id: string; handle: string; title: string }[];
  media: ProductMedia[];
  variants: CommerceVariant[];
}

export interface CommerceCollection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ProductMedia["image"];
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface CommerceAdapter {
  listProducts(options?: { first?: number; after?: string; buyerIp?: string; country?: string; readInventoryQuantity?: boolean }): Promise<Page<CommerceProduct>>;
  getProduct(handle: string, options?: { buyerIp?: string; country?: string; readInventoryQuantity?: boolean }): Promise<CommerceProduct | null>;
  listCollections(options?: { first?: number; after?: string; buyerIp?: string; country?: string }): Promise<Page<CommerceCollection>>;
}
