import "server-only";
import type { CommerceAdapter, CommerceCollection, CommerceProduct, CommerceVariant, Page, ProductMedia } from "../types";
import { ShopifyStorefrontError, storefrontQuery } from "./client";
import { COLLECTIONS_QUERY, PRODUCT_BY_HANDLE_QUERY, PRODUCT_CATEGORY_FIELDS_QUERY, PRODUCT_CONNECTIONS_QUERY, PRODUCT_INVENTORY_QUERY, PRODUCTS_QUERY } from "./queries";
import { inventoryQuantityEnabled, mergeVariantInventory, readOptionalInventory } from "./inventory-policy";
import { defaultCountry } from "./market";

type ImageNode = { url: string; width: number | null; height: number | null };
type MetafieldNode = { value: string; type: string } | null;
type MetaobjectNode = { fields: { key: string; value: string | null }[] };
type CategoryFieldNode = (NonNullable<MetafieldNode> & { reference?: MetaobjectNode | null; references?: { nodes: MetaobjectNode[] } | null }) | null;
type CategoryFields = {
  rugMaterial?: CategoryFieldNode;
  rugShape?: CategoryFieldNode;
  rugFeatures?: CategoryFieldNode;
  pileType?: CategoryFieldNode;
  careInstructions?: CategoryFieldNode;
  colorPattern?: CategoryFieldNode;
  pattern?: CategoryFieldNode;
};
type VariantNode = Omit<CommerceVariant, "image" | "quantityAvailable" | "dimensions"> & { image: ImageNode | null; dimensions?: MetafieldNode };
type MediaNode = { id: string; alt: string | null; mediaContentType: ProductMedia["type"]; previewImage: ImageNode | null; image?: ImageNode | null; sources?: ProductMedia["sources"]; originUrl?: string };
type Connection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type ProductNode = Omit<CommerceProduct, "media" | "variants" | "collections" | "dimensions" | "specifications"> & {
  category?: { id: string } | null;
  dimensions?: MetafieldNode;
  material?: MetafieldNode;
  construction?: MetafieldNode;
  pileHeight?: MetafieldNode;
  shape?: MetafieldNode;
  countryOfOrigin?: MetafieldNode;
  careInstructions?: MetafieldNode;
  collections: Connection<CommerceProduct["collections"][number]>;
  media: Connection<MediaNode>;
  variants: Connection<VariantNode>;
};

function metafieldText(field?: MetafieldNode): string | null {
  if (!field?.value?.trim()) return null;
  if (field.type === "dimension") {
    try {
      const dimension = JSON.parse(field.value) as { value?: string; unit?: string };
      const unit = { CENTIMETERS: "cm", METERS: "m", MILLIMETERS: "mm", INCHES: "in", FEET: "ft" }[dimension.unit as "CENTIMETERS"];
      return dimension.value ? `${dimension.value}${unit ? ` ${unit}` : ""}` : null;
    } catch { return null; }
  }
  if (field.type.startsWith("list.") || field.type.endsWith("_reference") || field.type === "json" || field.type === "rich_text_field") return null;
  return field.value.trim();
}

function categoryFieldText(field?: CategoryFieldNode): string | null {
  if (!field) return null;
  if (!field.type.endsWith("metaobject_reference")) return metafieldText(field);
  const entries = field.references?.nodes ?? (field.reference ? [field.reference] : []);
  const labels = entries.flatMap((entry) => {
    const name = entry.fields.find((item) => item.key === "label")?.value ?? entry.fields.find((item) => item.key === "name")?.value;
    return name?.trim() ? [name.trim()] : [];
  });
  return labels.length ? [...new Set(labels)].join(", ") : null;
}

async function loadCategoryFields(id: string, buyerIp?: string, country = defaultCountry()): Promise<CategoryFields | null> {
  try {
    const data = await storefrontQuery<{ product: CategoryFields | null }>(PRODUCT_CATEGORY_FIELDS_QUERY, { id, country }, { buyerIp });
    return data.product;
  } catch (error) {
    if (error instanceof ShopifyStorefrontError && error.kind === "graphql" && error.graphQLErrors?.length && error.graphQLErrors.every((item) => item.extensions?.code === "ACCESS_DENIED")) return null;
    throw error;
  }
}
type ProductConnections = Pick<ProductNode, "collections" | "media" | "variants">;
type InventoryResponse = { product: { variants: Connection<{ id: string; quantityAvailable: number | null }> } | null };

function nextCursor<T>(connection: Connection<T>): string | null {
  if (connection.pageInfo.hasNextPage && !connection.pageInfo.endCursor) {
    throw new ShopifyStorefrontError("Shopify returned an incomplete pagination cursor.", "response");
  }
  return connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
}

function page<T>(connection: Connection<T>): Page<T> {
  return { items: connection.nodes, nextCursor: nextCursor(connection) };
}

function pageSize(first = 50) {
  if (!Number.isInteger(first) || first < 1 || first > 250) {
    throw new RangeError("Page size must be between 1 and 250.");
  }
  return first;
}

async function completeConnections(node: ProductNode, buyerIp?: string, country = defaultCountry()): Promise<ProductConnections> {
  const collections = [...node.collections.nodes];
  const media = [...node.media.nodes];
  const variants = [...node.variants.nodes];
  let collectionAfter = nextCursor(node.collections);
  let mediaAfter = nextCursor(node.media);
  let variantAfter = nextCursor(node.variants);
  const seen = { collections: new Set<string>(), media: new Set<string>(), variants: new Set<string>() };
  if (collectionAfter) seen.collections.add(collectionAfter);
  if (mediaAfter) seen.media.add(mediaAfter);
  if (variantAfter) seen.variants.add(variantAfter);
  while (collectionAfter || mediaAfter || variantAfter) {
    const moreCollections = Boolean(collectionAfter);
    const moreMedia = Boolean(mediaAfter);
    const moreVariants = Boolean(variantAfter);
    const data = await storefrontQuery<{ product: Partial<ProductConnections> | null }>(
      PRODUCT_CONNECTIONS_QUERY,
      { id: node.id, country, collectionAfter, mediaAfter, variantAfter, moreCollections, moreMedia, moreVariants },
      { buyerIp },
    );
    if (!data.product) throw new ShopifyStorefrontError("Product disappeared while paging its data.", "response");
    if (moreCollections) {
      if (!data.product.collections) throw new ShopifyStorefrontError("Collection page missing from Shopify response.", "response");
      collections.push(...data.product.collections.nodes);
      collectionAfter = nextCursor(data.product.collections);
      if (collectionAfter && seen.collections.has(collectionAfter)) throw new ShopifyStorefrontError("Repeated collection cursor.", "response");
      if (collectionAfter) seen.collections.add(collectionAfter);
    }
    if (moreMedia) {
      if (!data.product.media) throw new ShopifyStorefrontError("Media page missing from Shopify response.", "response");
      media.push(...data.product.media.nodes);
      mediaAfter = nextCursor(data.product.media);
      if (mediaAfter && seen.media.has(mediaAfter)) throw new ShopifyStorefrontError("Repeated media cursor.", "response");
      if (mediaAfter) seen.media.add(mediaAfter);
    }
    if (moreVariants) {
      if (!data.product.variants) throw new ShopifyStorefrontError("Variant page missing from Shopify response.", "response");
      variants.push(...data.product.variants.nodes);
      variantAfter = nextCursor(data.product.variants);
      if (variantAfter && seen.variants.has(variantAfter)) throw new ShopifyStorefrontError("Repeated variant cursor.", "response");
      if (variantAfter) seen.variants.add(variantAfter);
    }
  }
  const done = { hasNextPage: false, endCursor: null };
  return { collections: { nodes: collections, pageInfo: done }, media: { nodes: media, pageInfo: done }, variants: { nodes: variants, pageInfo: done } };
}

async function inventoryByVariant(id: string, buyerIp?: string, country = defaultCountry()): Promise<Map<string, number | null>> {
  const quantities = new Map<string, number | null>();
  let after: string | null = null;
  const seen = new Set<string>();
  do {
    const data: InventoryResponse = await storefrontQuery<InventoryResponse>(
      PRODUCT_INVENTORY_QUERY,
      { id, after, country },
      { buyerIp },
    );
    if (!data.product) throw new ShopifyStorefrontError("Product disappeared while paging inventory.", "response");
    for (const variant of data.product.variants.nodes) quantities.set(variant.id, variant.quantityAvailable);
    after = nextCursor(data.product.variants);
    if (after && seen.has(after)) throw new ShopifyStorefrontError("Repeated inventory cursor.", "response");
    if (after) seen.add(after);
  } while (after);
  return quantities;
}

async function loadProduct(handle: string, buyerIp?: string, readInventoryQuantity = inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY), country = defaultCountry(), includeCategoryFields = false): Promise<CommerceProduct | null> {
  const data = await storefrontQuery<{ product: ProductNode | null }>(PRODUCT_BY_HANDLE_QUERY, { handle, country }, { buyerIp });
  if (!data.product) return null;
  const node = data.product;
  const connections = await completeConnections(node, buyerIp, country);
  const category = includeCategoryFields && node.category ? await loadCategoryFields(node.id, buyerIp, country) : null;
  const inventory = await readOptionalInventory(readInventoryQuantity, () => inventoryByVariant(node.id, buyerIp, country));
  if (inventory.status === "permission-denied" && process.env.NODE_ENV === "development") {
    console.warn("Shopify numeric inventory is unavailable: grant unauthenticated_read_product_inventory or leave SHOPIFY_READ_INVENTORY_QUANTITY=false. Availability still uses availableForSale.");
  }
  const quantities = inventory.data;
  const specifications = ([
    ["Material", categoryFieldText(category?.rugMaterial) ?? metafieldText(node.material)],
    ["Construction", metafieldText(node.construction)],
    ["Pile type", categoryFieldText(category?.pileType)],
    ["Pile height", metafieldText(node.pileHeight)],
    ["Shape", categoryFieldText(category?.rugShape) ?? metafieldText(node.shape)],
    ["Features", categoryFieldText(category?.rugFeatures)],
    ["Color", categoryFieldText(category?.colorPattern)],
    ["Pattern", categoryFieldText(category?.pattern)],
    ["Country of origin", metafieldText(node.countryOfOrigin)],
    ["Care instructions", categoryFieldText(category?.careInstructions) ?? metafieldText(node.careInstructions)],
  ] as const).flatMap(([label, field]) => {
    return field ? [{ label, value: field }] : [];
  });
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    dimensions: metafieldText(node.dimensions),
    specifications,
    availableForSale: node.availableForSale,
    collections: connections.collections.nodes,
    media: connections.media.nodes.map((item) => ({
      id: item.id,
      type: item.mediaContentType,
      alt: item.alt,
      image: item.image ?? item.previewImage,
      sources: item.sources ?? [],
      originUrl: item.originUrl ?? null,
    })),
    variants: mergeVariantInventory(connections.variants.nodes, quantities).map((variant) => ({
      ...variant,
      dimensions: metafieldText(variant.dimensions),
    })),
  };
}

export const shopifyCommerceAdapter: CommerceAdapter = {
  async listProducts(options = {}) {
    const data = await storefrontQuery<{ products: Connection<{ id: string; handle: string }> }>(
      PRODUCTS_QUERY,
      { first: pageSize(options.first), after: options.after ?? null, country: options.country ?? defaultCountry() },
      { buyerIp: options.buyerIp },
    );
    const items: CommerceProduct[] = [];
    for (let index = 0; index < data.products.nodes.length; index += 5) {
      const batch = await Promise.all(data.products.nodes.slice(index, index + 5).map(async ({ handle }) => {
        const product = await loadProduct(handle, options.buyerIp, options.readInventoryQuantity ?? inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY), options.country);
        if (!product) throw new ShopifyStorefrontError("Product disappeared during catalog fetch.", "response");
        return product;
      }));
      items.push(...batch);
    }
    return { items, nextCursor: nextCursor(data.products) };
  },
  getProduct(handle, options = {}) { return loadProduct(handle, options.buyerIp, options.readInventoryQuantity ?? inventoryQuantityEnabled(process.env.SHOPIFY_READ_INVENTORY_QUANTITY), options.country, true); },
  async listCollections(options = {}) {
    const data = await storefrontQuery<{ collections: Connection<CommerceCollection> }>(
      COLLECTIONS_QUERY,
      { first: pageSize(options.first), after: options.after ?? null, country: options.country ?? defaultCountry() },
      { buyerIp: options.buyerIp },
    );
    return page(data.collections);
  },
};
