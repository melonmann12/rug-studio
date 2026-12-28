import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import ts from "typescript";

function loadTs(path, imports = {}, env = {}, fetchImpl = globalThis.fetch) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const sandbox = { exports: {} };
  new Function("require", "module", "exports", "process", "URL", "fetch", "FormData", "Blob", "Buffer", compiled)(
    (name) => { if (name === "server-only") return {}; if (name === "node:crypto") return crypto; if (imports[name]) return imports[name]; throw new Error(name); },
    sandbox, sandbox.exports, { env }, URL, fetchImpl, FormData, Blob, Buffer,
  );
  return sandbox.exports;
}
const env = { CLOUDINARY_CLOUD_NAME: "sooshii-cloud", CLOUDINARY_API_KEY: "public-key", CLOUDINARY_API_SECRET: "private-secret", JUDGEME_PRIVATE_TOKEN: "judge-private", JUDGEME_SHOP_DOMAIN: "sooshii.myshopify.com" };
const util = loadTs("../lib/commerce/judgeme/submission.ts", {}, env);

test("SOOSHII upload proof binds HTTPS Cloudinary photo to the correct product", () => {
  const url = "https://res.cloudinary.com/sooshii-cloud/image/upload/v123/sooshii/reviews/photo.jpg";
  const expires = Date.now() + 60_000;
  const proof = util.imageProof("123", url, expires, env.CLOUDINARY_API_SECRET);
  const config = util.cloudinaryConfig();
  assert.equal(util.verifyImageProof("123", { url, expires, proof }, config), true);
  assert.equal(util.verifyImageProof("456", { url, expires, proof }, config), false);
  assert.equal(util.verifyImageProof("123", { url, expires: Date.now() - 1, proof }, config), false);
  assert.equal(util.verifyImageProof("123", { url: "https://res.cloudinary.com/other/image/upload/v123/sooshii/reviews/photo.jpg", expires, proof }, config), false);
  assert.equal(util.validImageUrl("https://res.cloudinary.com.attacker.test/sooshii/reviews/photo.jpg", config.cloudName), false);
});
test("photo validation accepts real JPEG and PNG signatures only", () => {
  assert.equal(util.validImage(Uint8Array.from([0xff, 0xd8, 0xff, 0]), "image/jpeg"), true);
  assert.equal(util.validImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), "image/png"), true);
  assert.equal(util.validImage(Uint8Array.from([0, 0, 0, 0]), "image/jpeg"), false);
  assert.equal(util.validImage(Uint8Array.from([0xff, 0xd8, 0xff]), "image/webp"), false);
});
test("photo upload signs the SOOSHII folder on the server and returns a product-bound proof", async () => {
  let sent;
  const upload = loadTs("../lib/commerce/judgeme/submission.ts", {}, env, async (url, init) => {
    sent = { url, form: init.body };
    return { ok: true, json: async () => ({ secure_url: "https://res.cloudinary.com/sooshii-cloud/image/upload/v123/sooshii/reviews/photo.jpg", public_id: "sooshii/reviews/photo" }) };
  });
  const file = new File([Uint8Array.from([0xff, 0xd8, 0xff, 0])], "photo.jpg", { type: "image/jpeg" });
  const result = await upload.uploadReviewImage(file, "123");
  assert.equal(sent.url, "https://api.cloudinary.com/v1_1/sooshii-cloud/image/upload");
  assert.equal(sent.form.get("folder"), "sooshii/reviews");
  assert.equal(sent.form.get("api_key"), env.CLOUDINARY_API_KEY);
  const params = `folder=sooshii/reviews&public_id=${sent.form.get("public_id")}&timestamp=${sent.form.get("timestamp")}`;
  assert.equal(sent.form.get("signature"), crypto.createHash("sha1").update(params + env.CLOUDINARY_API_SECRET).digest("hex"));
  assert.equal(upload.verifyImageProof("123", result, upload.cloudinaryConfig()), true);
  assert.equal(JSON.stringify(result).includes(env.CLOUDINARY_API_SECRET), false);
});
test("review submission validates inputs and sends SOOSHII URLs only to Judge.me", async () => {
  const calls = [];
  const judge = { judgeProductExists: async (id) => id === "123", invalidateJudgeReviews: () => {} };
  const fakeFetch = async (url, init) => { calls.push({ url, payload: JSON.parse(init.body) }); return { ok: true }; };
  const submit = loadTs("../app/api/reviews/submit/route.ts", {
    "next/server": { NextResponse: { json: (data, init = {}) => ({ status: init.status ?? 200, data }) } },
    "@/lib/commerce/judgeme/reviews": judge,
    "@/lib/commerce/judgeme/submission": util,
  }, env, fakeFetch);
    const make = (body) => new Request("https://sooshii.test/api/reviews/submit", { method: "POST", headers: { Origin: "https://sooshii.test", "Content-Type": "application/json", "x-real-ip": "192.0.2.15" }, body: JSON.stringify(body) });
    const base = { productId: "123", name: "Customer", email: "customer@example.com", rating: 5, title: "Great", body: "Lovely rug", images: [] };
    assert.equal((await submit.POST(make({ ...base, rating: 0 }))).status, 400);
    assert.equal((await submit.POST(make({ ...base, images: Array.from({ length: 6 }, () => ({})) }))).status, 400);
    assert.equal((await submit.POST(make({ ...base, images: [{ url: "https://evil.test/a.jpg", proof: "bad", expires: Date.now() + 1000 }] }))).status, 400);
    const result = await submit.POST(make(base));
    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://judge.me/api/v1/reviews");
    assert.equal(calls[0].payload.id, "123");
    assert.equal(calls[0].payload.platform, "shopify");
    assert.deepEqual(calls[0].payload.picture_urls, []);
    assert.equal(calls[0].payload.api_token, env.JUDGEME_PRIVATE_TOKEN);
    assert.equal((await submit.POST(make({ ...base, website: "spam.example" }))).status, 200);
    assert.equal(calls.length, 1);
    assert.equal((await submit.POST(make(base))).status, 200);
    assert.equal((await submit.POST(make(base))).status, 200);
    assert.equal((await submit.POST(make(base))).status, 429);
    assert.equal(calls.length, 3);
    assert.equal((await submit.POST(new Request("https://sooshii.test/api/reviews/submit", { method: "POST", headers: { Origin: "https://evil.test" }, body: JSON.stringify(base) }))).status, 403);
});
