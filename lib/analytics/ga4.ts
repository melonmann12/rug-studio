"use client";

import type { PublicCart, PublicCartLine } from "@/lib/commerce/shopify/cart";
import { consentChoice, variantContentId } from "@/lib/analytics/meta";

export const GA4_MEASUREMENT_ID = "G-W6CH0FTHTC";
type GA4Event = "page_view" | "view_item" | "add_to_cart" | "remove_from_cart" | "begin_checkout";
type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: IArguments[]; gtag?: Gtag; __sooshiiGA4Ready?: boolean } }

export function ga4Allowed() {
  try {
    if (consentChoice() !== true) return false;
    const shopifyConsent = window.Shopify?.customerPrivacy?.currentVisitorConsent() as { analytics?: string } | undefined;
    return shopifyConsent?.analytics !== "no";
  } catch { return false; }
}

function startGA4() {
  if (!ga4Allowed()) return false;
  if (window.__sooshiiGA4Ready) return true;
  window.__sooshiiGA4Ready = true;
  window.dataLayer ??= [];
  // Google Tag processes queued Arguments objects from the standard gtag stub.
  // eslint-disable-next-line prefer-rest-params
  window.gtag ??= function () { window.dataLayer?.push(arguments); };
  window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", GA4_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
  document.head.appendChild(script);
  return true;
}

export function syncGA4Consent() {
  if (!window.__sooshiiGA4Ready) return;
  try { window.gtag?.("consent", "update", { analytics_storage: ga4Allowed() ? "granted" : "denied" }); } catch { /* analytics never blocks shopping */ }
}

export function trackGA4(event: GA4Event, data: Record<string, unknown> = {}) {
  try {
    if (typeof window === "undefined" || !startGA4()) return false;
    window.gtag?.("event", event, { send_to: GA4_MEASUREMENT_ID, ...data });
    return true;
  } catch { return false; }
}

export function ga4CartItem(line: PublicCartLine, quantity = line.quantity) {
  const item_id = variantContentId(line.variantId);
  const price = Number(line.cost.each.amount);
  if (!item_id || !Number.isFinite(price) || quantity <= 0) return null;
  return { item_id, item_name: line.product.title, item_variant: line.variantTitle, price, quantity };
}

export function ga4CartData(cart: PublicCart) {
  const items = cart.lines.map((line) => ga4CartItem(line)).filter((item) => item !== null);
  const value = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!items.length || !Number.isFinite(value) || !cart.cost.total.currencyCode) return null;
  return { currency: cart.cost.total.currencyCode, value, items };
}
