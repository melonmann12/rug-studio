import nextEnv from "@next/env";
import { CART_BUYER_IDENTITY_UPDATE, CART_CREATE, CART_LINES_UPDATE, CART_QUERY } from "../lib/commerce/shopify/cart-queries.ts";

nextEnv.loadEnvConfig(process.cwd());
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !token) throw new Error("Shopify Storefront credentials are missing.");
const endpoint = `https://${domain}/api/2026-10/graphql.json`;
const countries = ["US", "CA", "GB", "AU"];
const summary = { countries: {}, freshCheckoutUrlsUnique: false, switching: {}, caLineRetry: null, legacyVN: null, zeroLineRecovery: null };
const money = (value) => value ? `${value.amount} ${value.currencyCode}` : null;
const cents = (value) => Math.round(Number(value.amount) * 100);
const clean = (value) => String(value).replace(/gid:\/\/shopify\/Cart\/[^\s,;]+/g, "[cart]");

async function query(document, variables = {}) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Shopify-Storefront-Private-Token": token },
    body: JSON.stringify({ query: document, variables }), cache: "no-store",
  });
  if (!response.ok) throw new Error(`Storefront HTTP ${response.status}`);
  const result = await response.json();
  if (result.errors?.length) throw new Error(result.errors.map((error) => clean(`${error.extensions?.code ?? "GRAPHQL_ERROR"}: ${error.message}`)).join(" | "));
  if (!result.data) throw new Error("Storefront returned no data");
  return result.data;
}

function payloadResult(payload) {
  if (!payload) throw new Error("Cart mutation returned no payload");
  return {
    cart: payload.cart,
    warnings: (payload.warnings ?? []).map((warning) => ({ code: warning.code, message: clean(warning.message) })),
    errors: (payload.userErrors ?? []).map((error) => ({ code: error.code, message: clean(error.message) })),
  };
}

function verifyCart(cart, country, variants) {
  const failures = [];
  if (!cart) return ["Shopify returned no cart"];
  if (cart.buyerIdentity?.countryCode !== country) failures.push(`buyerIdentity.countryCode=${cart.buyerIdentity?.countryCode ?? "null"}`);
  if (cart.totalQuantity !== 3) failures.push(`totalQuantity=${cart.totalQuantity}`);
  if (cart.lines.nodes.length !== 3) failures.push(`line count=${cart.lines.nodes.length}`);
  for (const variant of variants) {
    const line = cart.lines.nodes.find((item) => item.merchandise?.id === variant.id);
    if (!line) { failures.push(`${variant.title}: missing line`); continue; }
    if (line.quantity !== 1) failures.push(`${variant.title}: quantity=${line.quantity}`);
    if (!line.merchandise.availableForSale) failures.push(`${variant.title}: cart availableForSale=false`);
    if (money(line.cost.amountPerQuantity) !== money(variant.price)) failures.push(`${variant.title}: cart unit price ${money(line.cost.amountPerQuantity)} vs catalog ${money(variant.price)}`);
    if (cents(line.cost.totalAmount) !== cents(line.cost.amountPerQuantity) * line.quantity) failures.push(`${variant.title}: line total mismatch`);
  }
  const lineSubtotal = cart.lines.nodes.reduce((sum, line) => sum + cents(line.cost.totalAmount), 0);
  if (lineSubtotal !== cents(cart.cost.subtotalAmount)) failures.push(`subtotal ${money(cart.cost.subtotalAmount)} vs line sum ${lineSubtotal / 100}`);
  const tax = cart.cost.totalTaxAmount ? cents(cart.cost.totalTaxAmount) : 0;
  if (cents(cart.cost.totalAmount) !== cents(cart.cost.subtotalAmount) + tax) failures.push(`total ${money(cart.cost.totalAmount)} vs subtotal plus tax`);
  try {
    const checkout = new URL(cart.checkoutUrl);
    if (checkout.protocol !== "https:" || !checkout.hostname) failures.push("checkout URL is not HTTPS");
  } catch { failures.push("checkout URL is invalid"); }
  return failures;
}

const contextQuery = `query MarketProbe($country: CountryCode!) @inContext(country: $country) {
  localization { country { isoCode } availableCountries { isoCode } }
  product(handle: "test") { title availableForSale variants(first: 20) {
    nodes { id title availableForSale price { amount currencyCode } }
  } }
}`;

const carts = new Map();
for (const country of countries) {
  try {
    const data = await query(contextQuery, { country });
    const product = data.product;
    const variants = ["Small", "Medium", "Large"].map((title) => product?.variants.nodes.find((variant) => variant.title === title));
    const failures = [];
    if (data.localization.country.isoCode !== country) failures.push(`catalog context=${data.localization.country.isoCode}`);
    if (!data.localization.availableCountries.some((item) => item.isoCode === country)) failures.push("country absent from availableCountries");
    if (!product) failures.push("Test product not published");
    else if (!product.availableForSale) failures.push("Test product availableForSale=false");
    for (let i = 0; i < variants.length; i++) {
      if (!variants[i]) failures.push(`${["Small", "Medium", "Large"][i]}: variant missing`);
      else if (!variants[i].availableForSale) failures.push(`${variants[i].title}: catalog availableForSale=false`);
    }
    if (variants.some((variant) => !variant)) {
      summary.countries[country] = { status: "FAIL", failures };
      continue;
    }
    const result = payloadResult((await query(CART_CREATE, {
      lines: variants.map((variant) => ({ merchandiseId: variant.id, quantity: 1 })),
      buyerIdentity: { countryCode: country },
    })).cartCreate);
    failures.push(...result.errors.map((error) => `${error.code}: ${error.message}`));
    failures.push(...verifyCart(result.cart, country, variants));
    if (result.cart) {
      const fetched = (await query(CART_QUERY, { id: result.cart.id })).cart;
      failures.push(...verifyCart(fetched, country, variants).map((failure) => `retrieval: ${failure}`));
      carts.set(country, { cart: fetched, variants });
    }
    summary.countries[country] = {
      status: failures.length ? "FAIL" : "PASS", failures, warnings: result.warnings,
      catalogPrices: Object.fromEntries(variants.map((variant) => [variant.title, money(variant.price)])),
      cartPrices: Object.fromEntries((result.cart?.lines.nodes ?? []).map((line) => [line.merchandise?.title ?? "unknown", money(line.cost.amountPerQuantity)])),
      quantities: Object.fromEntries((result.cart?.lines.nodes ?? []).map((line) => [line.merchandise?.title ?? "unknown", line.quantity])),
      subtotal: money(result.cart?.cost.subtotalAmount), tax: money(result.cart?.cost.totalTaxAmount), total: money(result.cart?.cost.totalAmount),
      checkoutUrl: result.cart?.checkoutUrl ? "HTTPS URL present" : "missing",
    };
  } catch (error) {
    summary.countries[country] = { status: "FAIL", failures: [clean(error instanceof Error ? error.message : error)] };
  }
}
const checkoutUrls = [...carts.values()].map((entry) => entry.cart?.checkoutUrl).filter(Boolean);
summary.freshCheckoutUrlsUnique = checkoutUrls.length === countries.length && new Set(checkoutUrls).size === checkoutUrls.length;

for (const country of countries.filter((value) => value !== "US")) {
  const original = carts.get(country);
  if (!original?.cart) { summary.switching[`${country}->US->${country}`] = { status: "FAIL", failures: ["No fresh cart to switch"] }; continue; }
  const key = `${country}->US->${country}`;
  try {
    const toUS = payloadResult((await query(CART_BUYER_IDENTITY_UPDATE, { cartId: original.cart.id, buyerIdentity: { countryCode: "US" } })).cartBuyerIdentityUpdate);
    const back = payloadResult((await query(CART_BUYER_IDENTITY_UPDATE, { cartId: original.cart.id, buyerIdentity: { countryCode: country } })).cartBuyerIdentityUpdate);
    const failures = [
      ...toUS.errors.map((error) => `${error.code}: ${error.message}`), ...verifyCart(toUS.cart, "US", carts.get("US")?.variants ?? original.variants).map((error) => `to US: ${error}`),
      ...back.errors.map((error) => `${error.code}: ${error.message}`), ...verifyCart(back.cart, country, original.variants).map((error) => `back to ${country}: ${error}`),
    ];
    summary.switching[key] = { status: failures.length ? "FAIL" : "PASS", failures, warnings: [...toUS.warnings, ...back.warnings] };
  } catch (error) { summary.switching[key] = { status: "FAIL", failures: [clean(error instanceof Error ? error.message : error)] }; }
}

try {
  const ca = carts.get("CA");
  if (!ca?.cart) throw new Error("CA test cart unavailable");
  const retried = payloadResult((await query(CART_LINES_UPDATE, {
    cartId: ca.cart.id, lines: ca.cart.lines.nodes.map((line) => ({ id: line.id, quantity: 1 })),
  })).cartLinesUpdate);
  summary.caLineRetry = { country: retried.cart?.buyerIdentity.countryCode, quantities: retried.cart?.lines.nodes.map((line) => line.quantity), warnings: retried.warnings, errors: retried.errors };
} catch (error) { summary.caLineRetry = { error: clean(error instanceof Error ? error.message : error) }; }

try {
  const ca = carts.get("CA");
  const us = carts.get("US");
  if (!ca?.cart || !us?.variants) throw new Error("CA or US test cart unavailable");
  const contextual = payloadResult((await query(CART_BUYER_IDENTITY_UPDATE, { cartId: ca.cart.id, buyerIdentity: { countryCode: "US" } })).cartBuyerIdentityUpdate);
  if (!contextual.cart) throw new Error("Buyer country update returned no cart");
  const restored = payloadResult((await query(CART_LINES_UPDATE, {
    cartId: contextual.cart.id,
    lines: contextual.cart.lines.nodes.map((line) => ({ id: line.id, quantity: 1 })),
  })).cartLinesUpdate);
  const failures = [...restored.errors.map((error) => `${error.code}: ${error.message}`), ...verifyCart(restored.cart, "US", us.variants)];
  summary.zeroLineRecovery = { status: failures.length ? "FAIL" : "PASS", quantities: restored.cart?.lines.nodes.map((line) => line.quantity), warnings: restored.warnings, failures };
} catch (error) { summary.zeroLineRecovery = { status: "FAIL", failures: [clean(error instanceof Error ? error.message : error)] }; }

try {
  const us = carts.get("US");
  if (!us) throw new Error("No US Test variants available for legacy cart check");
  const legacyCreate = `mutation LegacyCartCreate($lines: [CartLineInput!]) { cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: VN } }) {
    cart { id totalQuantity buyerIdentity { countryCode } lines(first: 10) { nodes { id quantity merchandise { ... on ProductVariant { id } } } } }
    warnings { code message } userErrors { code message }
  } }`;
  const legacy = payloadResult((await query(legacyCreate, { lines: us.variants.map((variant) => ({ merchandiseId: variant.id, quantity: 1 })) })).cartCreate);
  if (!legacy.cart) throw new Error(`Legacy VN cart was rejected: ${legacy.errors.map((error) => `${error.code}: ${error.message}`).join(" | ")}`);
  const recovered = payloadResult((await query(CART_BUYER_IDENTITY_UPDATE, { cartId: legacy.cart.id, buyerIdentity: { countryCode: "US" } })).cartBuyerIdentityUpdate);
  const relined = recovered.cart && payloadResult((await query(CART_LINES_UPDATE, {
    cartId: recovered.cart.id, lines: recovered.cart.lines.nodes.map((line) => ({ id: line.id, quantity: 1 })),
  })).cartLinesUpdate);
  const failures = [...recovered.errors.map((error) => `${error.code}: ${error.message}`), ...verifyCart(relined?.cart, "US", us.variants)];
  summary.legacyVN = { status: failures.length ? "FAIL" : "PASS", initialCountry: legacy.cart.buyerIdentity.countryCode, initialQuantities: legacy.cart.lines.nodes.map((line) => line.quantity), afterCountryUpdate: recovered.cart?.lines.nodes.map((line) => line.quantity), afterLineUpdate: relined?.cart?.lines.nodes.map((line) => line.quantity), warnings: [...legacy.warnings, ...recovered.warnings, ...(relined?.warnings ?? [])], failures };
} catch (error) { summary.legacyVN = { status: "FAIL", failures: [clean(error instanceof Error ? error.message : error)] }; }

console.log(JSON.stringify(summary, null, 2));
if (!summary.freshCheckoutUrlsUnique || Object.values(summary.countries).some((item) => item.status !== "PASS") || Object.values(summary.switching).some((item) => item.status !== "PASS") || summary.legacyVN?.status !== "PASS" || summary.zeroLineRecovery?.status !== "PASS") process.exitCode = 1;
