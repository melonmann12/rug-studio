import test from "node:test";
import assert from "node:assert/strict";
import { dimensionDisplay } from "../lib/commerce/dimensions.ts";

test("Shopify centimeter variant names retain their label and show inches", () => {
  assert.deepEqual(dimensionDisplay("80 × 120 cm"), {
    original: "80 × 120 cm",
    metric: "80 × 120 cm",
    imperial: "31.5 × 47.2 in",
    secondary: "31.5 × 47.2 in",
  });
});

test("Shopify inch variant names retain their label and show centimeters", () => {
  assert.equal(dimensionDisplay('24 x 36 in')?.secondary, "61 × 91.4 cm");
  assert.equal(dimensionDisplay('24" x 36"')?.secondary, "61 × 91.4 cm");
  assert.equal(dimensionDisplay("2 x 3 ft")?.imperial, "24 × 36 in");
});

test("size classes and ambiguous units do not become invented dimensions", () => {
  assert.equal(dimensionDisplay("Large"), null);
  assert.equal(dimensionDisplay("80 x 120"), null);
  assert.equal(dimensionDisplay("80 cm x 120 in"), null);
});
