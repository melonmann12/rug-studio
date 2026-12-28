import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(new URL("../lib/commerce/shopify/cart.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const queries = Object.fromEntries(["CART_QUERY", "CART_CREATE", "CART_BUYER_IDENTITY_UPDATE", "CART_LINES_ADD", "CART_LINES_UPDATE", "CART_LINES_REMOVE"].map((name) => [name, name]));
const money = { amount: "12.00", currencyCode: "USD" };
const raw = { id: "gid://shopify/Cart/123?key=private", checkoutUrl: "https://example.myshopify.com/checkouts/123", buyerIdentity: { countryCode: "US" }, totalQuantity: 2, cost: { subtotalAmount: money, totalAmount: money, totalTaxAmount: null }, discountCodes: [], lines: { nodes: [{ id: "gid://shopify/CartLine/1", quantity: 2, merchandise: { id: "gid://shopify/ProductVariant/1", title: "Large", selectedOptions: [{ name: "Size", value: "Large" }], availableForSale: true, image: null, product: { handle: "test", title: "Test" } }, cost: { totalAmount: money, amountPerQuantity: money, compareAtAmountPerQuantity: null }, discountAllocations: [] }], pageInfo: { hasNextPage: false } } };
function cartModule(responder) {
  const calls = [];
  const storefrontQuery = async (query, variables) => { calls.push({ query, variables }); return responder(query, variables); };
  class ShopifyStorefrontError extends Error {}
  const sandbox = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) => {
    if (name === "server-only") return {};
    if (name === "./client") return { storefrontQuery, ShopifyStorefrontError };
    if (name === "./cart-queries") return queries;
    throw new Error(name);
  }, sandbox, sandbox.exports);
  return { cart: sandbox.exports, calls };
}
test("cart mutations use real variant and line IDs and return Shopify amounts", async () => {
  const { cart, calls } = cartModule((query) => ({ [query === "CART_CREATE" ? "cartCreate" : query === "CART_LINES_ADD" ? "cartLinesAdd" : query === "CART_LINES_UPDATE" ? "cartLinesUpdate" : "cartLinesRemove"]: { cart: raw, userErrors: [], warnings: [] } }));
  const created = await cart.createCart("gid://shopify/ProductVariant/1", 1, "US");
  await cart.addCartLine(raw.id, "gid://shopify/ProductVariant/1", 1);
  await cart.updateCartLine(raw.id, "gid://shopify/CartLine/1", 2);
  await cart.removeCartLine(raw.id, "gid://shopify/CartLine/1");
  assert.deepEqual(calls.map(({ query }) => query), ["CART_CREATE", "CART_LINES_ADD", "CART_LINES_UPDATE", "CART_LINES_REMOVE"]);
  assert.equal(calls[0].variables.lines[0].merchandiseId, "gid://shopify/ProductVariant/1");
  assert.equal(calls[0].variables.buyerIdentity.countryCode, "US");
  assert.equal(calls[2].variables.lines[0].id, "gid://shopify/CartLine/1");
  const publicView = cart.publicCart(created.cart);
  assert.equal(publicView.cost.total.amount, "12.00");
  assert.equal(publicView.totalQuantity, 2);
  assert.equal(publicView.lines[0].variantTitle, "Large");
  assert.equal(JSON.stringify(publicView).includes("private"), false);
});
test("cart user errors block mutations and warnings remain visible", async () => {
  const { cart } = cartModule(() => ({ cartLinesAdd: { cart: raw, userErrors: [{ code: "MERCHANDISE_OUT_OF_STOCK", message: "Sold out", field: ["lines"] }], warnings: [] } }));
  await assert.rejects(() => cart.addCartLine(raw.id, "gid://shopify/ProductVariant/1", 1), /Sold out/);
  const { cart: warned } = cartModule(() => ({ cartCreate: { cart: raw, userErrors: [], warnings: [{ code: "MERCHANDISE_OUT_OF_STOCK", message: "Quantity adjusted" }] } }));
  const result = await warned.createCart("gid://shopify/ProductVariant/1", 1, "US");
  assert.deepEqual(warned.publicCart(result.cart, result.warnings).warnings, ["Quantity adjusted"]);
});
test("invalid carts are missing and oversized responses fail closed", async () => {
  const { cart } = cartModule(() => ({ cart: null }));
  assert.equal(await cart.getCart("expired"), null);
  assert.throws(() => cart.publicCart({ ...raw, lines: { ...raw.lines, pageInfo: { hasNextPage: true } } }), /too many lines/);
});
test("Storefront failures propagate without manufacturing cart data", async () => {
  const { cart } = cartModule(() => { throw new Error("Network unavailable"); });
  await assert.rejects(() => cart.getCart(raw.id), /Network unavailable/);
  await assert.rejects(() => cart.createCart("gid://shopify/ProductVariant/1", 1, "US"), /Network unavailable/);
});
test("buyer country update uses Shopify and zero-quantity lines stay removable", async () => {
  const { cart, calls } = cartModule(() => ({ cartBuyerIdentityUpdate: { cart: { ...raw, buyerIdentity: { countryCode: "CA" } }, userErrors: [], warnings: [] } }));
  const updated = await cart.updateBuyerCountry(raw.id, "CA");
  assert.equal(calls[0].query, "CART_BUYER_IDENTITY_UPDATE");
  assert.equal(calls[0].variables.buyerIdentity.countryCode, "CA");
  assert.equal(updated.cart.buyerIdentity.countryCode, "CA");
  const zero = cart.publicCart({ ...raw, lines: { ...raw.lines, nodes: [{ ...raw.lines.nodes[0], quantity: 0, merchandise: null }] } });
  assert.equal(zero.lines[0].available, false);
  assert.equal(zero.lines[0].quantity, 0);
});
test("zero-quantity recovery requests Shopify to restore exact line quantities", async () => {
  const { cart, calls } = cartModule(() => ({ cartLinesUpdate: { cart: raw, userErrors: [], warnings: [] } }));
  const result = await cart.restoreCartLines(raw.id, [{ id: "gid://shopify/CartLine/1", quantity: 2 }]);
  assert.deepEqual(calls[0].variables.lines, [{ id: "gid://shopify/CartLine/1", quantity: 2 }]);
  assert.equal(result.cart.lines.nodes[0].quantity, 2);
});
