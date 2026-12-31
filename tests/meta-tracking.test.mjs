import test from "node:test";
import assert from "node:assert/strict";
import { consentChoice, productData, saveConsent, trackMeta, variantContentId } from "../lib/analytics/meta.ts";

test("Shopify variant IDs and money become catalog matching Meta fields", () => {
  assert.equal(variantContentId("gid://shopify/ProductVariant/123456789"), "123456789");
  assert.equal(variantContentId("gid://shopify/Product/123456789"), null);
  assert.deepEqual(productData("gid://shopify/ProductVariant/123456789", { amount: "119.50", currencyCode: "USD" }, "Rug"), {
    content_ids: ["123456789"], content_type: "product", content_name: "Rug", value: 119.5, currency: "USD",
  });
});

test("Meta events load only after consent and stop after revocation", () => {
  const calls = [];
  const storage = new Map();
  const scripts = [];
  globalThis.window = {
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    dispatchEvent: () => {},
  };
  globalThis.document = { createElement: () => ({}), head: { appendChild: (script) => scripts.push(script) } };
  assert.equal(consentChoice(), null);
  trackMeta("PageView");
  assert.equal(scripts.length, 0);
  saveConsent(true);
  trackMeta("PageView");
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq = (...args) => calls.push(args);
  trackMeta("ViewContent", { content_ids: ["123"] });
  trackMeta("Search", { search_string: "rug" });
  trackMeta("AddToCart", { content_ids: ["123"], value: 10, currency: "USD" });
  assert.deepEqual(calls.map((entry) => entry[2]), ["ViewContent", "Search", "AddToCart"]);
  saveConsent(false);
  trackMeta("PageView");
  assert.equal(calls.at(-1)[0], "consent");
  assert.equal(calls.at(-1)[1], "revoke");
  delete globalThis.window;
  delete globalThis.document;
});
