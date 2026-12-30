import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as inventoryPolicy from "../lib/commerce/shopify/inventory-policy.ts";

const source = readFileSync(new URL("../lib/commerce/shopify/adapter.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const queries = Object.fromEntries(["COLLECTIONS_QUERY", "PRODUCT_BY_HANDLE_QUERY", "PRODUCT_CATEGORY_FIELDS_QUERY", "PRODUCT_CONNECTIONS_QUERY", "PRODUCT_INVENTORY_QUERY", "PRODUCTS_QUERY"].map((name) => [name, name]));
const done = { hasNextPage: false, endCursor: null };
const product = {
  id: "product-id", handle: "test", title: "Test", description: "", availableForSale: false,
  collections: { nodes: [], pageInfo: done },
  media: { nodes: [], pageInfo: done },
  variants: { nodes: [{ id: "variant-id", title: "Default", availableForSale: false, selectedOptions: [], price: { amount: "10.00", currencyCode: "USD" }, compareAtPrice: null, image: null }], pageInfo: done },
};

function makeAdapter(flag, inventoryResponse, categoryResponse = () => ({ product: null })) {
  const calls = [];
  const storefrontQuery = async (query) => {
    calls.push(query);
    if (query === "PRODUCTS_QUERY") return { products: { nodes: [{ id: product.id, handle: product.handle }], pageInfo: done } };
    if (query === "PRODUCT_BY_HANDLE_QUERY") return { product };
    if (query === "PRODUCT_CATEGORY_FIELDS_QUERY") return categoryResponse();
    if (query === "PRODUCT_INVENTORY_QUERY") return inventoryResponse();
    throw new Error(`Unexpected query: ${query}`);
  };
  class ShopifyStorefrontError extends Error {
    constructor(message, kind, graphQLErrors) { super(message); this.kind = kind; this.graphQLErrors = graphQLErrors; }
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
  return { adapter: sandboxModule.exports.shopifyCommerceAdapter, calls, ShopifyStorefrontError };
}

test("adapter list and detail never run inventory query when env is false", async () => {
  const { adapter, calls } = makeAdapter("false", () => { throw new Error("Inventory query must not run"); });
  const list = await adapter.listProducts();
  const detail = await adapter.getProduct("test");
  assert.deepEqual(calls, ["PRODUCTS_QUERY", "PRODUCT_BY_HANDLE_QUERY", "PRODUCT_BY_HANDLE_QUERY"]);
  assert.equal(list.items[0].variants[0].availableForSale, false);
  assert.equal(list.items[0].variants[0].quantityAvailable, null);
  assert.equal(detail.variants[0].quantityAvailable, null);
  assert.equal(detail.dimensions, null);
  assert.deepEqual(detail.specifications, []);
});

test("rug category references take precedence while custom fields fill missing specifications", async () => {
  const originalCategory = product.category;
  const originalFields = { material: product.material, shape: product.shape, construction: product.construction };
  const categoryValue = (labels) => ({
    type: "list.metaobject_reference", value: JSON.stringify(labels.map((_, index) => `gid://shopify/Metaobject/${index}`)),
    references: { nodes: labels.map((label) => ({ fields: [{ key: "label", value: label }] })) },
  });
  try {
    product.category = { id: "rug-category" };
    product.material = { value: "Fallback wool", type: "single_line_text_field" };
    product.shape = { value: "Fallback round", type: "single_line_text_field" };
    product.construction = { value: "Hand tufted", type: "single_line_text_field" };
    const { adapter, calls } = makeAdapter("false", () => { throw new Error("Inventory query must not run"); }, () => ({ product: {
      rugMaterial: categoryValue(["Wool", "Cotton"]),
      rugShape: { type: "metaobject_reference", value: "gid://shopify/Metaobject/shape", reference: { fields: [{ key: "label", value: "Oval" }] } },
      pileType: categoryValue(["Low"]),
      rugFeatures: null,
    } }));
    const detail = await adapter.getProduct("test");
    assert.ok(calls.includes("PRODUCT_CATEGORY_FIELDS_QUERY"));
    assert.deepEqual(detail.specifications, [
      { label: "Material", value: "Wool, Cotton" },
      { label: "Construction", value: "Hand tufted" },
      { label: "Pile type", value: "Low" },
      { label: "Shape", value: "Oval" },
    ]);
  } finally {
    product.category = originalCategory;
    Object.assign(product, originalFields);
  }
});

test("unavailable category references use custom values without showing raw IDs", async () => {
  const originalCategory = product.category;
  const originalMaterial = product.material;
  try {
    product.category = { id: "rug-category" };
    product.material = { value: "Wool", type: "single_line_text_field" };
    const { adapter } = makeAdapter("false", () => {}, () => ({ product: {
      rugMaterial: { type: "metaobject_reference", value: "gid://shopify/Metaobject/1", reference: null },
      rugFeatures: { type: "list.metaobject_reference", value: '["gid://shopify/Metaobject/2"]', references: null },
    } }));
    const detail = await adapter.getProduct("test");
    assert.deepEqual(detail.specifications, [{ label: "Material", value: "Wool" }]);
  } finally {
    product.category = originalCategory;
    product.material = originalMaterial;
  }
});

test("missing metaobject access keeps custom product details available", async () => {
  const originalCategory = product.category;
  const originalMaterial = product.material;
  try {
    product.category = { id: "rug-category" };
    product.material = { value: "Wool", type: "single_line_text_field" };
    let denied;
    const { adapter, ShopifyStorefrontError } = makeAdapter("false", () => {}, () => { throw denied; });
    denied = new ShopifyStorefrontError("Access denied", "graphql", [{ message: "Access denied", extensions: { code: "ACCESS_DENIED" } }]);
    assert.deepEqual((await adapter.getProduct("test")).specifications, [{ label: "Material", value: "Wool" }]);
  } finally {
    product.category = originalCategory;
    product.material = originalMaterial;
  }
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

test("adapter maps only present product specifications and variant dimensions", async () => {
  const { adapter } = makeAdapter("false", () => { throw new Error("Inventory query must not run"); });
  const originalFields = {
    dimensions: product.dimensions,
    material: product.material,
    construction: product.construction,
    variants: product.variants,
  };
  try {
    product.dimensions = { value: "120 x 180 cm", type: "single_line_text_field" };
    product.material = { value: "Wool", type: "single_line_text_field" };
    product.construction = null;
    product.variants = { nodes: [{ ...originalFields.variants.nodes[0], dimensions: { value: "80 x 120 cm", type: "single_line_text_field" } }], pageInfo: done };
    const detail = await adapter.getProduct("test");
    assert.equal(detail.dimensions, "120 x 180 cm");
    assert.equal(detail.variants[0].dimensions, "80 x 120 cm");
    assert.deepEqual(detail.specifications, [{ label: "Material", value: "Wool" }]);
    assert.equal(detail.description, "");
  } finally {
    Object.assign(product, originalFields);
  }
});
