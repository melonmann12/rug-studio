import test from "node:test";
import assert from "node:assert/strict";
import { inventoryQuantityEnabled, mergeVariantInventory, readOptionalInventory } from "../lib/commerce/shopify/inventory-policy.ts";

test("the string false and unset flag never execute StorefrontProductInventory", async () => {
  let calls = 0;
  const read = async () => { calls++; return new Map([["variant", 3]]); };
  for (const value of ["false", undefined, "TRUE", "1", ""]) {
    const result = await readOptionalInventory(inventoryQuantityEnabled(value), read);
    assert.equal(result.status, "disabled");
    assert.equal(result.data, null);
  }
  assert.equal(calls, 0);
});

test("true enables numeric inventory", async () => {
  let calls = 0;
  const result = await readOptionalInventory(inventoryQuantityEnabled("true"), async () => { calls++; return new Map([["variant", 3]]); });
  assert.equal(calls, 1);
  assert.equal(result.status, "available");
  assert.equal(result.data.get("variant"), 3);
});

test("disabled numeric inventory leaves Shopify availability intact", () => {
  const variants = [{ id: "available", availableForSale: true }, { id: "sold-out", availableForSale: false }];
  assert.deepEqual(mergeVariantInventory(variants, null), [
    { id: "available", availableForSale: true, quantityAvailable: null },
    { id: "sold-out", availableForSale: false, quantityAvailable: null },
  ]);
});

test("only a quantityAvailable permission denial degrades to unknown quantity", async () => {
  const denied = {
    kind: "graphql",
    graphQLErrors: [{ message: "Access denied for quantityAvailable field. Required access: unauthenticated_read_product_inventory", path: ["product", "variants", "quantityAvailable"], extensions: { code: "ACCESS_DENIED" } }],
  };
  const result = await readOptionalInventory(true, async () => { throw denied; });
  assert.equal(result.status, "permission-denied");
  assert.equal(result.data, null);

  const other = { kind: "graphql", graphQLErrors: [{ message: "Invalid field", path: ["product", "title"], extensions: { code: "GRAPHQL_VALIDATION_FAILED" } }] };
  await assert.rejects(() => readOptionalInventory(true, async () => { throw other; }), (error) => error === other);
});
