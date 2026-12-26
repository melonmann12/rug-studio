import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeShopifyGraphQLErrors } from "../lib/commerce/shopify/errors.ts";

test("development GraphQL diagnostics retain useful field details without leaking credentials", () => {
  const token = "private-test-token";
  const [error] = sanitizeShopifyGraphQLErrors([{
    message: `Access denied for quantityAvailable field. Required access: unauthenticated_read_product_inventory. ${token}`,
    path: ["products", 0, "variants", 0, "quantityAvailable"],
    extensions: { code: "ACCESS_DENIED" },
  }], token);
  assert.match(error.message, /quantityAvailable/);
  assert.doesNotMatch(error.message, /private-test-token/);
  assert.deepEqual(error.path, ["products", 0, "variants", 0, "quantityAvailable"]);
  assert.equal(error.extensions.code, "ACCESS_DENIED");
});
