/** Public mode flag only; credentials stay in server-only Shopify modules. */
const mode = process.env.NEXT_PUBLIC_COMMERCE_MODE ?? "mock";
if (mode !== "mock" && mode !== "shopify") throw new Error("NEXT_PUBLIC_COMMERCE_MODE must be mock or shopify.");
export const isShopifyMode = mode === "shopify";
