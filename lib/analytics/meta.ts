import type { Money } from "@/lib/commerce/types";

export const META_PIXEL_ID = "938429709263370";
const CONSENT_KEY = "sooshii_meta_marketing_consent";

type Fbq = (...args: unknown[]) => void;
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq; __sooshiiMetaReady?: boolean } }

export function consentChoice(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const choice = window.localStorage.getItem(CONSENT_KEY);
    return choice === "yes" ? true : choice === "no" ? false : null;
  } catch { return null; }
}

export function saveConsent(allowed: boolean) {
  try { window.localStorage.setItem(CONSENT_KEY, allowed ? "yes" : "no"); } catch { /* storage may be disabled */ }
  if (!allowed && window.__sooshiiMetaReady) window.fbq?.("consent", "revoke");
  if (allowed && window.__sooshiiMetaReady) window.fbq?.("consent", "grant");
  window.dispatchEvent(new Event("sooshii:consent"));
}

export function startMeta() {
  if (typeof window === "undefined" || window.__sooshiiMetaReady || consentChoice() !== true) return;
  window.__sooshiiMetaReady = true;
  if (!window.fbq) {
    const stub = ((...args: unknown[]) => {
      if (stub.callMethod) stub.callMethod(...args);
      else stub.queue.push(args);
    }) as Fbq & { callMethod?: Fbq; queue: unknown[][]; push?: Fbq; loaded?: boolean; version?: string };
    stub.queue = [];
    stub.push = stub;
    stub.loaded = true;
    stub.version = "2.0";
    window.fbq = stub;
    window._fbq = stub;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  window.fbq("init", META_PIXEL_ID);
}

export function variantContentId(gid: string): string | null {
  return /^gid:\/\/shopify\/ProductVariant\/(\d+)$/.exec(gid)?.[1] ?? null;
}

export function trackMeta(event: "PageView" | "ViewContent" | "Search" | "AddToCart", data?: Record<string, unknown>) {
  if (consentChoice() !== true) return;
  startMeta();
  window.fbq?.("trackSingle", META_PIXEL_ID, event, data);
}

export function productData(variantId: string, price: Money, name: string) {
  const id = variantContentId(variantId);
  const value = Number(price.amount);
  if (!id || !Number.isFinite(value) || !price.currencyCode) return null;
  return { content_ids: [id], content_type: "product", content_name: name, value, currency: price.currencyCode };
}
