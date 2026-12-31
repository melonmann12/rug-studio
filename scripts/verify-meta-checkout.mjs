import nextEnv from "@next/env";
import { CART_CREATE } from "../lib/commerce/shopify/cart-queries.ts";

nextEnv.loadEnvConfig(process.cwd());
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !token) throw new Error("Shopify Storefront configuration is missing.");

async function query(document, variables = {}) {
  const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Shopify-Storefront-Private-Token": token },
    body: JSON.stringify({ query: document, variables }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Storefront API HTTP ${response.status}`);
  const body = await response.json();
  if (body.errors?.length) throw new Error("Storefront GraphQL returned an error.");
  return body.data;
}

const catalog = await query(`query MetaCheckoutSample { localization { country { isoCode } } products(first: 25) { nodes { variants(first: 25) { nodes { id availableForSale price { amount currencyCode } } } } } }`);
const variant = catalog.products.nodes.flatMap((product) => product.variants.nodes).find((item) => item.availableForSale && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(item.id));
if (!variant) throw new Error("No available Shopify variant found for checkout validation.");
const countryCode = catalog.localization.country.isoCode;
const result = await query(CART_CREATE, { lines: [{ merchandiseId: variant.id, quantity: 1 }], buyerIdentity: { countryCode } });
const payload = result.cartCreate;
if (payload.userErrors?.length || !payload.cart) throw new Error("Shopify could not create a validation cart.");
const cart = payload.cart;
const line = cart.lines.nodes.find((item) => item.merchandise?.id === variant.id);
const url = new URL(cart.checkoutUrl);
if (!line || line.quantity !== 1 || line.cost.amountPerQuantity.currencyCode !== variant.price.currencyCode || url.protocol !== "https:") throw new Error("Checkout cart data does not match the selected variant.");
console.log("Shopify variant ID, cart price, currency, and HTTPS checkout handoff: PASS (no checkout opened or purchase placed)");
