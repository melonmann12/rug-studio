import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../lib/analytics/ga4.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;

function moduleWithConsent(consent) {
  const sandbox = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) => {
    if (name === "@/lib/analytics/meta") return { consentChoice: () => consent.allowed, variantContentId: (gid) => /^gid:\/\/shopify\/ProductVariant\/(\d+)$/.exec(gid)?.[1] ?? null };
    throw new Error(`Unexpected import: ${name}`);
  }, sandbox, sandbox.exports);
  return sandbox.exports;
}

test("GA4 waits for consent, initializes once, and stops after refusal", () => {
  const consent = { allowed: null };
  const ga4 = moduleWithConsent(consent);
  const scripts = [];
  globalThis.window = { Shopify: { customerPrivacy: { currentVisitorConsent: () => ({ analytics: "yes" }) } } };
  globalThis.document = { createElement: () => ({}), head: { appendChild: (script) => scripts.push(script) } };
  assert.equal(ga4.trackGA4("page_view"), false);
  assert.equal(scripts.length, 0);
  consent.allowed = true;
  assert.equal(ga4.trackGA4("page_view"), true);
  assert.equal(ga4.trackGA4("view_item", { items: [{ item_id: "123" }] }), true);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0].src, /gtag\/js\?id=G-W6CH0FTHTC$/);
  assert.equal(Object.prototype.toString.call(window.dataLayer[0]), "[object Arguments]");
  assert.deepEqual([...window.dataLayer[0]].slice(0, 2), ["consent", "default"]);
  assert.equal(window.dataLayer.filter((entry) => entry[0] === "config").length, 1);
  assert.equal(window.dataLayer.filter((entry) => entry[0] === "event").length, 2);
  consent.allowed = false;
  ga4.syncGA4Consent();
  assert.equal(ga4.trackGA4("begin_checkout"), false);
  assert.equal(window.dataLayer.filter((entry) => entry[0] === "event").length, 2);
  assert.equal(window.dataLayer.at(-1)[2].analytics_storage, "denied");
  delete globalThis.window;
  delete globalThis.document;
});

test("Shopify analytics refusal overrides marketing consent", () => {
  const ga4 = moduleWithConsent({ allowed: true });
  globalThis.window = { Shopify: { customerPrivacy: { currentVisitorConsent: () => ({ analytics: "no" }) } } };
  assert.equal(ga4.ga4Allowed(), false);
  delete globalThis.window;
});

test("GA4 cart items use numeric Shopify variant IDs and actual money", () => {
  const ga4 = moduleWithConsent({ allowed: false });
  const line = { quantity: 2, variantId: "gid://shopify/ProductVariant/123", variantTitle: "Large", product: { title: "Rug" }, cost: { each: { amount: "49.50", currencyCode: "USD" } } };
  assert.deepEqual(ga4.ga4CartItem(line), { item_id: "123", item_name: "Rug", item_variant: "Large", price: 49.5, quantity: 2 });
  assert.deepEqual(ga4.ga4CartData({ lines: [line], cost: { total: { amount: "104.00", currencyCode: "USD" } } }), {
    currency: "USD", value: 99, items: [{ item_id: "123", item_name: "Rug", item_variant: "Large", price: 49.5, quantity: 2 }],
  });
});
