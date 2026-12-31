import test from "node:test";
import assert from "node:assert/strict";
import { consentChoice, productData, saveConsent, setMetaRegionRequiresConsent, startMeta, trackMeta, variantContentId } from "../lib/analytics/meta.ts";
import { regionRequiresMetaConsent } from "../lib/analytics/meta-region.ts";
import { canShareShopifyConsent } from "../lib/analytics/shopify-consent-domain.ts";
import { parseMetaCustomData, validMetaEventId } from "../lib/analytics/meta-capi-data.ts";

test("Shopify consent can reach only a checkout on the storefront root domain", () => {
  assert.equal(canShareShopifyConsent("www.sooshii.com", "checkout.sooshii.com"), true);
  assert.equal(canShareShopifyConsent("www.sooshii.com", "wr7m8t-bw.myshopify.com"), false);
  assert.equal(canShareShopifyConsent("www.sooshii.com", "fake-sooshii.com"), false);
});

test("regional defaults require a choice only in opt-in or unknown locations", () => {
  for (const country of ["DE", "GB", "CH", "BR", "CA", null]) assert.equal(regionRequiresMetaConsent(country), true);
  for (const country of ["US", "VN", "AU"]) assert.equal(regionRequiresMetaConsent(country), false);
});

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

test("saved refusal and browser opt-out override regional default", () => {
  const storage = new Map();
  const originalNavigator = globalThis.navigator;
  globalThis.window = { localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) }, dispatchEvent: () => {} };
  setMetaRegionRequiresConsent(false);
  assert.equal(consentChoice(), true);
  saveConsent(false);
  assert.equal(consentChoice(), false);
  saveConsent(true);
  Object.defineProperty(globalThis, "navigator", { value: { globalPrivacyControl: true }, configurable: true });
  assert.equal(consentChoice(), false);
  Object.defineProperty(globalThis, "navigator", { value: { doNotTrack: "1" }, configurable: true });
  assert.equal(consentChoice(), false);
  Object.defineProperty(globalThis, "navigator", { value: originalNavigator, configurable: true });
  delete globalThis.window;
});

test("an existing initialized pixel is not initialized twice", () => {
  const calls = [];
  const fbq = (...args) => calls.push(args);
  fbq.getState = () => ({ pixels: [{ id: "938429709263370" }] });
  globalThis.window = { localStorage: { getItem: () => "yes" }, fbq };
  startMeta();
  assert.equal(calls.length, 0);
  delete globalThis.window;
});

test("browser and server copies use one event ID and the same Shopify product data", () => {
  const calls = [];
  const requests = [];
  const oldFetch = globalThis.fetch;
  const oldFlag = process.env.NEXT_PUBLIC_META_CAPI_ENABLED;
  process.env.NEXT_PUBLIC_META_CAPI_ENABLED = "true";
  globalThis.fetch = async (url, options) => { requests.push({ url, options }); return { ok: true }; };
  globalThis.window = { location: { href: "https://www.sooshii.com/products/rug" }, localStorage: { getItem: () => "yes" }, fbq: (...args) => calls.push(args) };
  trackMeta("ViewContent", { content_ids: ["123"], content_type: "product", content_name: "Rug", value: 79, currency: "USD" });
  assert.equal(requests.length, 1);
  const browser = calls.at(-1);
  const server = JSON.parse(requests[0].options.body);
  assert.equal(browser[0], "trackSingle");
  assert.equal(browser[2], "ViewContent");
  assert.equal(browser[4].eventID, server.event_id);
  assert.equal(validMetaEventId(server.event_id), true);
  assert.deepEqual(browser[3], server.custom_data);
  assert.deepEqual(parseMetaCustomData(server.event_name, server.custom_data), server.custom_data);
  delete globalThis.window;
  globalThis.fetch = oldFetch;
  if (oldFlag === undefined) delete process.env.NEXT_PUBLIC_META_CAPI_ENABLED;
  else process.env.NEXT_PUBLIC_META_CAPI_ENABLED = oldFlag;
});

test("server event validation rejects mismatched catalog IDs and amounts", () => {
  assert.equal(parseMetaCustomData("AddToCart", { content_ids: ["123"], content_type: "product", value: 79, currency: "USD", contents: [{ id: "456", quantity: 1, item_price: 79 }] }), null);
  assert.equal(parseMetaCustomData("ViewContent", { content_ids: ["gid://shopify/ProductVariant/123"], content_type: "product", value: 79, currency: "USD" }), null);
  assert.equal(parseMetaCustomData("ViewContent", { content_ids: ["123"], content_type: "product", value: 79, currency: "US" }), null);
});
