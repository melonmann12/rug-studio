import { hasPrivacyOptOut, savedMetaConsent } from "@/lib/analytics/meta";
import { canShareShopifyConsent } from "@/lib/analytics/shopify-consent-domain";

const SCRIPT_URL = "https://cdn.shopify.com/shopifycloud/consent-tracking-api/v0.1/consent-tracking-api.js";
const publicToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const checkoutDomain = process.env.NEXT_PUBLIC_SHOPIFY_CHECKOUT_DOMAIN;

type CustomerPrivacy = NonNullable<NonNullable<Window["Shopify"]>["customerPrivacy"]>;

let loader: Promise<CustomerPrivacy> | null = null;
let pending: Promise<void> = Promise.resolve();

function loadPrivacyApi(): Promise<CustomerPrivacy> {
  if (window.Shopify?.customerPrivacy) return Promise.resolve(window.Shopify.customerPrivacy);
  if (loader) return loader;
  loader = new Promise<CustomerPrivacy>((resolve, reject) => {
    function initialize() {
      const shopify = window.Shopify;
      if (shopify?.customerPrivacy) { resolve(shopify.customerPrivacy); return; }
      if (!shopify?.loadFeatures) { reject(new Error("Shopify privacy loader unavailable")); return; }
      shopify.loadFeatures([{ name: "consent-tracking-api", version: "0.1" }], (error) => {
        if (error || !window.Shopify?.customerPrivacy) reject(new Error("Shopify privacy API unavailable"));
        else resolve(window.Shopify.customerPrivacy);
      });
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
    if (existing && (window.Shopify?.customerPrivacy || window.Shopify?.loadFeatures)) { initialize(); return; }
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", initialize, { once: true });
    script.addEventListener("error", () => reject(new Error("Shopify privacy script failed to load")), { once: true });
    if (!existing) { script.src = SCRIPT_URL; script.async = true; document.head.appendChild(script); }
  }).catch((error) => { loader = null; throw error; });
  return loader;
}

export function syncShopifyConsent(allowed: boolean): Promise<void> {
  const actualAllowed = allowed && !hasPrivacyOptOut();
  pending = pending.catch(() => undefined).then(async () => {
    if (!publicToken || !checkoutDomain) throw new Error("Shopify privacy configuration is missing");
    const checkoutHost = new URL(`https://${checkoutDomain}`).hostname;
    const storefrontHost = window.location.hostname.replace(/^www\./, "");
    if (!actualAllowed && !canShareShopifyConsent(storefrontHost, checkoutHost)) {
      throw new Error("Shopify checkout cannot carry this privacy choice until it uses a SOOSHII checkout domain.");
    }
    const privacy = await loadPrivacyApi();
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error("Shopify privacy consent timed out")), 8000);
      privacy.setTrackingConsent({
        analytics: actualAllowed, marketing: actualAllowed, preferences: false, sale_of_data: actualAllowed,
        headlessStorefront: true, checkoutRootDomain: checkoutHost,
        storefrontRootDomain: storefrontHost, storefrontAccessToken: publicToken,
      }, (result) => {
        window.clearTimeout(timeout);
        if (result?.error) reject(new Error("Shopify privacy consent was rejected"));
        else resolve();
      });
    });
  });
  return pending;
}

export function syncSavedShopifyConsent(): Promise<void> {
  const saved = savedMetaConsent();
  if (saved === null && !hasPrivacyOptOut()) return Promise.resolve();
  if (saved !== true || hasPrivacyOptOut()) return syncShopifyConsent(false);
  return loadPrivacyApi().then((privacy) => {
    const choice = privacy.currentVisitorConsent();
    return syncShopifyConsent(choice.marketing !== "no" && choice.sale_of_data !== "no");
  });
}
