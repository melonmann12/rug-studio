import test from "node:test";
import assert from "node:assert/strict";
import { displayImage, formatMoney, preferredVariant, selectedVariant } from "../lib/commerce/presentation.ts";

const product = {
  media: [{ image: { url: "https://cdn.shopify.com/s/files/example.jpg", width: 500, height: 500 } }],
  variants: [
    { id: "small", availableForSale: false, selectedOptions: [{ name: "Size", value: "Small" }], price: { amount: "80.00", currencyCode: "USD" }, image: null },
    { id: "large", availableForSale: true, selectedOptions: [{ name: "Size", value: "Large" }], price: { amount: "120.00", currencyCode: "USD" }, image: { url: "https://cdn.shopify.com/s/files/large.jpg", width: 500, height: 500 } },
  ],
};

test("size selection keeps the selected variant's own price and availability", () => {
  const small = selectedVariant(product, { Size: "Small" });
  const large = selectedVariant(product, { Size: "Large" });
  assert.equal(small?.availableForSale, false);
  assert.equal(formatMoney(small.price), "$80.00");
  assert.equal(large?.availableForSale, true);
  assert.equal(formatMoney(large.price), "$120.00");
  assert.equal(selectedVariant(product, { Size: "Medium" }), null);
});

test("preferred variant and image use the available variant", () => {
  assert.equal(preferredVariant(product)?.id, "large");
  assert.equal(displayImage(product)?.url, product.variants[1].image.url);
});

test("products without variants or images expose no invented value", () => {
  assert.equal(preferredVariant({ variants: [], media: [] }), null);
  assert.equal(displayImage({ variants: [], media: [] }), null);
});
