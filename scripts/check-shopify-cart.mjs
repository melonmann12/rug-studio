import nextEnv from "@next/env";
const { loadEnvConfig } = nextEnv;
import { CART_QUERY, CART_CREATE, CART_BUYER_IDENTITY_UPDATE, CART_LINES_ADD, CART_LINES_UPDATE, CART_LINES_REMOVE } from "../lib/commerce/shopify/cart-queries.ts";
loadEnvConfig(process.cwd());
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !token) { console.error("Shopify cart check: credentials missing."); process.exitCode = 1; }
else {
  const endpoint = `https://${domain}/api/2026-10/graphql.json`;
  async function query(document, variables = {}) {
    const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Shopify-Storefront-Private-Token": token }, body: JSON.stringify({ query: document, variables }), cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (result.errors?.length) throw new Error(result.errors.map((error) => error.extensions?.code || "GRAPHQL_ERROR").join(", "));
    if (!result.data) throw new Error("No response data");
    return result.data;
  }
  function cartResult(payload) {
    if (payload.userErrors?.length) throw new Error(payload.userErrors.map((error) => error.code || "CART_ERROR").join(", "));
    if (!payload.cart) throw new Error("No cart returned");
    if (payload.warnings?.length) console.log(`Cart warnings: ${payload.warnings.map((warning) => warning.code).join(", ")}`);
    return payload.cart;
  }
  try {
    const data = await query(`query CartTestProducts @inContext(country: US) { localization { availableCountries { isoCode } } products(first: 20) { nodes { title availableForSale variants(first: 20) { nodes { id title availableForSale } } } } }`);
    if (!data.localization.availableCountries.some((country) => country.isoCode === "US")) throw new Error("US is not an enabled storefront country.");
    const product = data.products.nodes.find((entry) => entry.title === "Test" && entry.variants.nodes.length >= 3);
    if (!product) throw new Error("Test product with three variants is not published to the Storefront API in US context.");
    const variants = product.variants.nodes.slice(0, 3);
    if (variants.some((variant) => !variant.availableForSale)) throw new Error("One of the first three variants is unavailable; cart mutations were skipped.");
    let cart = cartResult((await query(CART_CREATE, { lines: [{ merchandiseId: variants[0].id, quantity: 1 }], buyerIdentity: { countryCode: "US" } })).cartCreate);
    if (cart.buyerIdentity.countryCode !== "US" || cart.totalQuantity !== 1 || cart.lines.nodes[0]?.quantity !== 1) throw new Error("cartCreate did not retain US buyer identity and the first variant.");
    console.log(`cartCreate ${variants[0].title} in US: PASS`);
    for (const variant of variants.slice(1)) cart = cartResult((await query(CART_LINES_ADD, { cartId: cart.id, lines: [{ merchandiseId: variant.id, quantity: 1 }] })).cartLinesAdd);
    if (cart.totalQuantity !== 3 || cart.lines.nodes.length !== 3) throw new Error("Adding three variants did not produce three distinct lines.");
    if (cart.lines.nodes.some((line) => line.quantity !== 1 || !line.merchandise?.availableForSale)) throw new Error("A Test variant was adjusted or unavailable in the cart.");
    console.log(`Add ${variants.slice(1).map((variant) => variant.title).join(" and ")} in US: PASS`);
    const restored = (await query(CART_QUERY, { id: cart.id })).cart;
    if (!restored || restored.totalQuantity !== 3) throw new Error("Cart retrieval did not restore three items.");
    console.log("Cart retrieval and totals: PASS");
    const checkout = new URL(restored.checkoutUrl);
    if (checkout.protocol !== "https:") throw new Error("Checkout URL is not HTTPS.");
    console.log("Shopify checkout URL: PASS (no checkout opened)");
    cart = cartResult((await query(CART_LINES_UPDATE, { cartId: cart.id, lines: [{ id: cart.lines.nodes[0].id, quantity: 2 }] })).cartLinesUpdate);
    if (cart.totalQuantity !== 4) throw new Error("Quantity update did not produce four items.");
    console.log("Quantity update: PASS");
    cart = cartResult((await query(CART_LINES_REMOVE, { cartId: cart.id, lineIds: cart.lines.nodes.map((line) => line.id) })).cartLinesRemove);
    if (cart.totalQuantity !== 0 || cart.lines.nodes.length !== 0) throw new Error("Removal did not empty the cart.");
    console.log("Line removal: PASS");
    if (data.localization.availableCountries.some((country) => country.isoCode === "CA")) {
      cart = cartResult((await query(CART_CREATE, { lines: variants.map((variant) => ({ merchandiseId: variant.id, quantity: 1 })), buyerIdentity: { countryCode: "CA" } })).cartCreate);
      console.log(`cartCreate all three in CA: country ${cart.buyerIdentity.countryCode}; line quantities ${cart.lines.nodes.map((line) => line.quantity).join(",") || "none"}`);
      cart = cartResult((await query(CART_BUYER_IDENTITY_UPDATE, { cartId: cart.id, buyerIdentity: { countryCode: "US" } })).cartBuyerIdentityUpdate);
      if (cart.buyerIdentity.countryCode !== "US") throw new Error("cartBuyerIdentityUpdate did not set US country.");
      console.log(`cartBuyerIdentityUpdate CA to US: country restored; line quantities ${cart.lines.nodes.map((line) => line.quantity).join(",") || "none"}`);
      if (cart.totalQuantity !== 3) throw new Error("Shopify leaves CA cart lines at zero after switching to US; inventory or fulfillment settings require Admin review.");
    }
  } catch (error) {
    console.error(`Shopify cart check failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    process.exitCode = 1;
  }
}
