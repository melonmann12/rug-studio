import nextEnv from "@next/env";
import { PRODUCTS_QUERY, PRODUCT_BY_HANDLE_QUERY, COLLECTIONS_QUERY } from "../lib/commerce/shopify/queries.ts";
import { sanitizeShopifyGraphQLErrors } from "../lib/commerce/shopify/errors.ts";

nextEnv.loadEnvConfig(process.cwd());
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) || !token) {
  console.error("Shopify diagnostic unavailable: configure the private Storefront API token in .env.local.");
  process.exit(1);
}

async function run(name, query, variables = {}) {
  try {
    const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Shopify-Storefront-Private-Token": token },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
    if (!response.ok) { console.log(`${name}: HTTP ${response.status}`); return null; }
    const result = await response.json();
    if (result.errors?.length) {
      console.log(`${name}: GraphQL errors`);
      for (const error of sanitizeShopifyGraphQLErrors(result.errors, token)) console.log(JSON.stringify({ message: error.message, path: error.path, code: error.extensions?.code }));
      return null;
    }
    console.log(`${name}: OK`);
    return result.data;
  } catch {
    console.log(`${name}: network unavailable`);
    return null;
  }
}

const baseline = await run("baseline", "query Baseline { products(first: 1) { nodes { handle title } } collections(first: 1) { nodes { handle title } } }");
if (!baseline) process.exitCode = 1;
await run("original-phase-2-product-list", `query OriginalPhase2ProductList($first: Int!, $after: String) {
  products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
    nodes {
      id handle title description availableForSale
      collections(first: 250) { nodes { id handle title } pageInfo { hasNextPage } }
      media(first: 250) { nodes {
        id alt mediaContentType previewImage { url width height }
        ... on MediaImage { image { url width height } }
        ... on Video { sources { url mimeType } }
        ... on Model3d { sources { url mimeType } }
        ... on ExternalVideo { originUrl }
      } pageInfo { hasNextPage } }
      variants(first: 250) { nodes {
        id title availableForSale quantityAvailable selectedOptions { name value }
        price { amount currencyCode } compareAtPrice { amount currencyCode }
        image { url width height }
      } pageInfo { hasNextPage } }
    }
    pageInfo { hasNextPage endCursor }
  }
}`, { first: 50, after: null });
if (!await run("product-list", PRODUCTS_QUERY, { first: 1, after: null })) process.exitCode = 1;
if (!await run("collection-list", COLLECTIONS_QUERY, { first: 1, after: null })) process.exitCode = 1;
const handle = baseline?.products?.nodes?.[0]?.handle;
if (handle) {
  if (!await run("product-detail", PRODUCT_BY_HANDLE_QUERY, { handle })) process.exitCode = 1;
  await run("inventory-permission", `query InventoryPermission($handle: String!) {
    product(handle: $handle) { variants(first: 1) { nodes { id quantityAvailable } } }
  }`, { handle });
}
