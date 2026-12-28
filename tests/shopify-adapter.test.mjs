import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as inventoryPolicy from "../lib/commerce/shopify/inventory-policy.ts";

const source = readFileSync(new URL("../lib/commerce/shopify/adapter.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const queries = Object.fromEntries(["COLLECTIONS_QUERY", "PRODUCT_BY_HANDLE_QUERY", "PRODUCT_CONNECTIONS_QUERY", "PRODUCT_INVENTORY_QUERY", "PRODUCTS_QUERY"].map((name) => [name, name]));
const done = { hasNextPage: false, endCursor: null };
const product = {
  id: "product-id", handle: "test", title: "Test", description: "", availableForSale: false,
  collections: { nodes: [], pageInfo: done },
  media: { nodes: [], pageInfo: done },
  variants: { nodes: [{ id: "variant-id", title: "Default", availableForSale: false, selectedOptions: [], price: { amount: "10.00", currencyCode: "USD" }, compareAtPrice: null, image: null }], pageInfo: done },
};

function makeAdapter(flag, inventoryResponse) {
  const calls = [];
  const storefrontQuery = async (query) => {
    calls.push(query);
    if (query === "PRODUCTS_QUERY") return { products: { nodes: [{ id: product.id, handle: product.handle }], pageInfo: done } };
    if (query === "PRODUCT_BY_HANDLE_QUERY") return { product };
    if (query === "PRODUCT_INVENTORY_QUERY") return inventoryResponse();
    throw new Error(`Unexpected query: ${query}`);
  };
  class ShopifyStorefrontError extends Error {
    constructor(message, kind) { super(message); this.kind = kind; }
  }
  const sandboxModule = { exports: {} };
  const requireModule = (name) => {
    if (name === "server-only") return {};
    if (name === "./client") return { ShopifyStorefrontError, storefrontQuery };
    if (name === "./queries") return queries;
    if (name === "./inventory-policy") return inventoryPolicy;
    if (name === "./market") return { defaultCountry: () => "US" };
    throw new Error(`Unexpected import: ${name}`);
  };
  new Function("require", "module", "exports", "process", compiled)(requireModule, sandboxModule, sandboxModule.exports, { env: { SHOPIFY_READ_INVENTORY_QUANTITY: flag, NODE_ENV: "test" } });
  return { adapter: sandboxModule.exports.shopifyCommerceAdapter, calls };
}

test("adapter list and detail never run inventory query when env is false", async () => {
  const { adapter, calls } = makeAdapter("false", () => { throw new Error("Inventory query must not run"); });
  const list = await adapter.listProducts();
  const detail = await adapter.getProduct("test");
  assert.deepEqual(calls, ["PRODUCTS_QUERY", "PRODUCT_BY_HANDLE_QUERY", "PRODUCT_BY_HANDLE_QUERY"]);
  assert.equal(list.items[0].variants[0].availableForSale, false);
  assert.equal(list.items[0].variants[0].quantityAvailable, null);
  assert.equal(detail.variants[0].quantityAvailable, null);
});

test("adapter keeps product availableForSale when inventory scope is missing", async () => {
  const denied = { kind: "graphql", graphQLErrors: [{ message: "Access denied for quantityAvailable field. Required access: unauthenticated_read_product_inventory", extensions: { code: "ACCESS_DENIED" } }] };
  const { adapter, calls } = makeAdapter("true", () => { throw denied; });
  const detail = await adapter.getProduct("test");
  assert.deepEqual(calls, ["PRODUCT_BY_HANDLE_QUERY", "PRODUCT_INVENTORY_QUERY"]);
  assert.equal(detail.variants[0].availableForSale, false);
  assert.equal(detail.variants[0].quantityAvailable, null);
});

test("adapter does not swallow unrelated inventory GraphQL errors", async () => {
  const error = { kind: "graphql", graphQLErrors: [{ message: "Invalid field", extensions: { code: "GRAPHQL_VALIDATION_FAILED" } }] };
  const { adapter } = makeAdapter("true", () => { throw error; });
  await assert.rejects(() => adapter.getProduct("test"), (caught) => caught === error);
});
