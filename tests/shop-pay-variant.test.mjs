import test from "node:test";
import assert from "node:assert/strict";
import { shopPayVariant } from "../lib/commerce/shopify/shop-pay-variant.ts";

test("Shop Pay follows the selected Shopify variant", () => {
  assert.equal(shopPayVariant("gid://shopify/ProductVariant/123"), "123:1");
  assert.equal(shopPayVariant("gid://shopify/ProductVariant/456"), "456:1");
});

test("Shop Pay hides for an invalid or missing variant ID", () => {
  assert.equal(shopPayVariant(""), null);
  assert.equal(shopPayVariant("gid://shopify/Product/123"), null);
  assert.equal(shopPayVariant("gid://shopify/ProductVariant/abc"), null);
});
