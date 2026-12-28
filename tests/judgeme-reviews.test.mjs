import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../lib/commerce/judgeme/reviews.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function reviewsModule(fetch) {
  const sandbox = { exports: {} };
  new Function("require", "module", "exports", "process", "fetch", "URL", "Map", "Set", compiled)(
    (name) => { if (name === "server-only") return {}; throw new Error(name); },
    sandbox, sandbox.exports,
    { env: { JUDGEME_SHOP_DOMAIN: "example.myshopify.com", JUDGEME_PRIVATE_TOKEN: "private-test-token" } },
    fetch, URL, Map, Set,
  );
  return sandbox.exports;
}
function response(data) { return { ok: true, json: async () => data }; }
test("Judge reviews use an exact Shopify product match and expose only public fields", async () => {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url: new URL(url), options });
    if (url.pathname.endsWith("products/-1")) return response({ product: { id: 99, external_id: "123" } });
    return response({ reviews: [
      { id: 1, rating: 5, title: "Lovely", body: "Great rug", reviewer: { name: "A Buyer", email: "secret@example.com" }, verified: "confirmed-buyer", pictures: [{ urls: { original: "https://cdn.example.com/one.jpg" } }] },
      { id: 2, rating: 4, reviewer_name: "secret2@example.com", body: "Email me at body@example.com", verified: "not-verified", pictures: [{ hidden: true, url: "https://cdn.example.com/hidden.jpg" }] },
      { id: 3, rating: 5, product_external_id: "wrong-product" },
      { id: 4, rating: 5, published: false },
    ] });
  };
  const page = await reviewsModule(fetch).getReviewPage("123", 1);
  assert.deepEqual(page.summary, { rating: 4.5, count: 2 });
  assert.equal(page.canReview, true);
  assert.equal(page.reviews[0].verifiedBuyer, true);
  assert.deepEqual(page.reviews[0].images, ["https://cdn.example.com/one.jpg"]);
  assert.equal(page.reviews[1].verifiedBuyer, false);
  assert.deepEqual(page.reviews[1].images, []);
  assert.equal(JSON.stringify(page).includes("secret@example.com"), false);
  assert.equal(JSON.stringify(page).includes("secret2@example.com"), false);
  assert.equal(JSON.stringify(page).includes("body@example.com"), false);
  assert.equal(JSON.stringify(page).includes("private-test-token"), false);
  assert.equal(calls[1].url.searchParams.get("product_id"), "99");
  assert.equal(calls[1].url.searchParams.get("published"), "true");
  assert.equal(calls[0].options.headers["X-Api-Token"], "private-test-token");
  assert.equal(calls[0].url.searchParams.has("api_token"), false);
});
test("unknown Judge product stays empty and never falls back to another product", async () => {
  let requests = 0;
  const data = await reviewsModule(async () => { requests++; return response({ product: { id: 99, external_id: "another" } }); }).getReviewPage("123", 1);
  assert.equal(data.summary.count, 0);
  assert.equal(data.canReview, false);
  assert.deepEqual(data.reviews, []);
  assert.equal(requests, 1);
});
test("Judge failures reject without synthetic reviews", async () => {
  const judgeReviews = reviewsModule(async () => { throw new Error("network"); });
  await assert.rejects(() => judgeReviews.getReviewPage("123", 1), /temporarily unavailable/);
});
