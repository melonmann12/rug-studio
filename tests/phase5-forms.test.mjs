import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import ts from "typescript";

function loadTs(path, imports = {}, env = {}, fetchImpl = globalThis.fetch) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const sandbox = { exports: {} };
  new Function("require", "module", "exports", "process", "fetch", "AbortSignal", "TextDecoder", "Uint8Array", "Date", "URL", compiled)(
    (name) => { if (name === "server-only") return {}; if (name === "node:crypto") return crypto; if (imports[name]) return imports[name]; throw new Error(name); },
    sandbox, sandbox.exports, { env }, fetchImpl, AbortSignal, TextDecoder, Uint8Array, Date, URL,
  );
  return sandbox.exports;
}

const env = { SHOPIFY_STORE_DOMAIN: "sooshii.myshopify.com", SHOPIFY_ADMIN_ACCESS_TOKEN: "admin-secret", RESEND_API_KEY: "email-secret", CONTACT_FROM_EMAIL: "hello@sooshii.com" };
const request = (body, origin = "https://sooshii.test") => new Request("https://sooshii.test/api/contact", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("form security rejects cross-origin and oversized payloads and limits requests", async () => {
  const security = loadTs("../lib/forms/security.ts", {}, env);
  assert.equal(security.sameOrigin(request({})), true);
  assert.equal(security.sameOrigin(request({}, "https://evil.test")), false);
  assert.equal(await security.readJson(request({ message: "a".repeat(2000) }), 100), null);
  assert.equal(security.validEmail("hello@example.com"), true);
  assert.equal(security.validEmail("foo\r\n@evil.test"), false);
  const limited = request({});
  assert.equal(security.withinLimit(limited, "test", 1, 60_000), true);
  assert.equal(security.withinLimit(limited, "test", 1, 60_000), false);
});

test("contact delivery fixes recipient and keeps key in server request header", async () => {
  let call;
  const contact = loadTs("../lib/forms/contact.ts", {}, env, async (url, options) => { call = { url, options }; return { ok: true }; });
  await contact.deliverContact({ name: "Buyer", email: "buyer@example.com", subject: "Order question", message: "Please help with my order." });
  const payload = JSON.parse(call.options.body);
  assert.equal(call.url, "https://api.resend.com/emails");
  assert.deepEqual(payload.to, ["hello@sooshii.com"]);
  assert.equal(payload.reply_to, "buyer@example.com");
  assert.equal(call.options.headers.Authorization, "Bearer email-secret");
  assert.equal(call.options.body.includes("email-secret"), false);
  const unavailable = loadTs("../lib/forms/contact.ts", {}, { ...env, RESEND_API_KEY: "" });
  await assert.rejects(() => unavailable.deliverContact({ name: "Buyer", email: "buyer@example.com", subject: "Other", message: "Hello there!" }), /not configured/);
});

test("newsletter records explicit Shopify marketing consent after customer upsert", async () => {
  const calls = [];
  const newsletter = loadTs("../lib/forms/newsletter.ts", {}, env, async (url, options) => {
    calls.push({ url, options });
    return { ok: true, json: async () => ({ data: calls.length === 1 ? { customerSet: { customer: { id: "gid://shopify/Customer/123" }, userErrors: [] } } : { customerEmailMarketingConsentUpdate: { customer: { id: "gid://shopify/Customer/123" }, userErrors: [] } } }) };
  });
  await newsletter.subscribeNewsletter("buyer@example.com");
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://sooshii.myshopify.com/admin/api/2026-10/graphql.json");
  assert.equal(calls[0].options.headers["X-Shopify-Access-Token"], "admin-secret");
  assert.deepEqual(JSON.parse(calls[0].options.body).variables, { email: "buyer@example.com" });
  const consent = JSON.parse(calls[1].options.body).variables.consent;
  assert.equal(consent.marketingState, "SUBSCRIBED");
  assert.equal(consent.marketingOptInLevel, "SINGLE_OPT_IN");
  assert.ok(!calls[1].options.body.includes("admin-secret"));
});

test("newsletter rejects Shopify consent errors instead of reporting success", async () => {
  let count = 0;
  const newsletter = loadTs("../lib/forms/newsletter.ts", {}, env, async () => ({ ok: true, json: async () => ++count === 1 ? { data: { customerSet: { customer: { id: "gid://shopify/Customer/123" }, userErrors: [] } } } : { data: { customerEmailMarketingConsentUpdate: { customer: null, userErrors: [{ message: "consent failed" }] } } } }));
  await assert.rejects(() => newsletter.subscribeNewsletter("buyer@example.com"), /consent/);
});

const jsonResponse = { NextResponse: { json: (data, init = {}) => ({ status: init.status ?? 200, data }) } };

test("contact route validates fields and never sends spam or cross-origin requests", async () => {
  const security = loadTs("../lib/forms/security.ts", {}, env);
  const sent = [];
  const route = loadTs("../app/api/contact/route.ts", {
    "next/server": jsonResponse,
    "@/lib/forms/security": security,
    "@/lib/forms/contact": { CONTACT_SUBJECTS: ["Product question", "Order question", "Custom rugs", "Other"], deliverContact: async (value) => sent.push(value) },
  }, env);
  const base = { name: "Buyer", email: "buyer@example.com", subject: "Product question", message: "I have a question about this rug." };
  assert.equal((await route.POST(request(base, "https://evil.test"))).status, 403);
  assert.equal((await route.POST(request({ ...base, subject: "Injected" }))).status, 400);
  assert.equal((await route.POST(request({ ...base, website: "spam" }))).status, 200);
  assert.equal(sent.length, 0);
  assert.equal((await route.POST(request(base))).status, 200);
  assert.equal(sent.length, 1);
});

test("newsletter route requires opt-in and surfaces provider failure", async () => {
  const security = loadTs("../lib/forms/security.ts", {}, env);
  let calls = 0;
  const route = loadTs("../app/api/newsletter/route.ts", {
    "next/server": jsonResponse,
    "@/lib/forms/security": security,
    "@/lib/forms/newsletter": { subscribeNewsletter: async () => { calls++; throw new Error("private provider details"); } },
  }, env);
  const make = (body) => new Request("https://sooshii.test/api/newsletter", { method: "POST", headers: { Origin: "https://sooshii.test", "Content-Type": "application/json" }, body: JSON.stringify(body) });
  assert.equal((await route.POST(make({ email: "buyer@example.com", consent: false }))).status, 400);
  assert.equal(calls, 0);
  const result = await route.POST(make({ email: "buyer@example.com", consent: true }));
  assert.equal(result.status, 503);
  assert.equal(JSON.stringify(result.data).includes("private provider details"), false);
  assert.equal(calls, 1);
});
