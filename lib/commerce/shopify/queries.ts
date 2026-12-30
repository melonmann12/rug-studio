const COLLECTION_FIELDS = `id handle title`;
const MEDIA_FIELDS = `
  id alt mediaContentType previewImage { url width height }
  ... on MediaImage { image { url width height } }
  ... on Video { sources { url mimeType } }
  ... on Model3d { sources { url mimeType } }
  ... on ExternalVideo { originUrl }
`;
const VARIANT_FIELDS = `
  id title availableForSale selectedOptions { name value }
  price { amount currencyCode }
  compareAtPrice { amount currencyCode }
  image { url width height }
  dimensions: metafield(namespace: "custom", key: "dimensions") { value type }
`;
const PRODUCT_SPECIFICATION_FIELDS = `
  dimensions: metafield(namespace: "custom", key: "dimensions") { value type }
  material: metafield(namespace: "custom", key: "material") { value type }
  construction: metafield(namespace: "custom", key: "construction") { value type }
  pileHeight: metafield(namespace: "custom", key: "pile_height") { value type }
  shape: metafield(namespace: "custom", key: "shape") { value type }
  countryOfOrigin: metafield(namespace: "custom", key: "country_of_origin") { value type }
  careInstructions: metafield(namespace: "custom", key: "care_instructions") { value type }
`;
const PAGE_INFO = `pageInfo { hasNextPage endCursor }`;

/** Keep catalog pages lightweight; detailed connections are fetched per product. */
export const PRODUCTS_QUERY = `
  query StorefrontProducts($first: Int!, $after: String, $country: CountryCode!) @inContext(country: $country) {
    products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
      nodes { id handle }
      ${PAGE_INFO}
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = `
  query StorefrontProductByHandle($handle: String!, $country: CountryCode!) @inContext(country: $country) {
    product(handle: $handle) {
      id handle title description availableForSale category { id }
      ${PRODUCT_SPECIFICATION_FIELDS}
      collections(first: 20) { nodes { ${COLLECTION_FIELDS} } ${PAGE_INFO} }
      media(first: 20) { nodes { ${MEDIA_FIELDS} } ${PAGE_INFO} }
      variants(first: 20) { nodes { ${VARIANT_FIELDS} } ${PAGE_INFO} }
    }
  }
`;

/** Category values are usually metaobject references; read their labels, not the stored GIDs. */
export const PRODUCT_CATEGORY_FIELDS_QUERY = `
  query StorefrontProductCategoryFields($id: ID!, $country: CountryCode!) @inContext(country: $country) {
    product(id: $id) {
      rugMaterial: metafield(namespace: "shopify", key: "rug-material") { ...CategoryValue }
      rugShape: metafield(namespace: "shopify", key: "rug-shape") { ...CategoryValue }
      rugFeatures: metafield(namespace: "shopify", key: "rug-features") { ...CategoryValue }
      pileType: metafield(namespace: "shopify", key: "pile-type") { ...CategoryValue }
      careInstructions: metafield(namespace: "shopify", key: "care-instructions") { ...CategoryValue }
      colorPattern: metafield(namespace: "shopify", key: "color-pattern") { ...CategoryValue }
      pattern: metafield(namespace: "shopify", key: "pattern") { ...CategoryValue }
    }
  }
  fragment CategoryValue on Metafield {
    value type
    reference { ... on Metaobject { fields { key value } } }
    references(first: 20) { nodes { ... on Metaobject { fields { key value } } } }
  }
`;

export const PRODUCT_CONNECTIONS_QUERY = `
  query StorefrontProductConnections($id: ID!, $country: CountryCode!, $collectionAfter: String, $mediaAfter: String, $variantAfter: String, $moreCollections: Boolean!, $moreMedia: Boolean!, $moreVariants: Boolean!) @inContext(country: $country) {
    product(id: $id) {
      collections(first: 20, after: $collectionAfter) @include(if: $moreCollections) { nodes { ${COLLECTION_FIELDS} } ${PAGE_INFO} }
      media(first: 20, after: $mediaAfter) @include(if: $moreMedia) { nodes { ${MEDIA_FIELDS} } ${PAGE_INFO} }
      variants(first: 20, after: $variantAfter) @include(if: $moreVariants) { nodes { ${VARIANT_FIELDS} } ${PAGE_INFO} }
    }
  }
`;

/** Requires unauthenticated_read_product_inventory on the Headless storefront token. */
export const PRODUCT_INVENTORY_QUERY = `
  query StorefrontProductInventory($id: ID!, $after: String, $country: CountryCode!) @inContext(country: $country) {
    product(id: $id) {
      variants(first: 100, after: $after) {
        nodes { id quantityAvailable }
        ${PAGE_INFO}
      }
    }
  }
`;

export const COLLECTIONS_QUERY = `
  query StorefrontCollections($first: Int!, $after: String, $country: CountryCode!) @inContext(country: $country) {
    collections(first: $first, after: $after) {
      nodes { id handle title description image { url width height } }
      ${PAGE_INFO}
    }
  }
`;
