import type { Money } from "@/lib/commerce/types";

export const META_PIXEL_ID = "938429709263370";
const CONSENT_KEY = "sooshii_meta_marketing_consent";
let regionRequiresConsent: boolean | null = null;

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  getState?: () => { pixels?: { id: string }[] };
};
type ShopifyPrivacy = {
  currentVisitorConsent: () => { marketing?: string; sale_of_data?: string };
  setTrackingConsent: (choices: {
    analytics: boolean; marketing: boolean; preferences: boolean; sale_of_data: boolean;
    headlessStorefront: true; checkoutRootDomain: string; storefrontRootDomain: string;
    storefrontAccessToken: string;
  }, callback: (result?: { error?: string }) => void) => void;
};
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq; __sooshiiMetaReady?: boolean; Shopify?: { customerPrivacy?: ShopifyPrivacy; loadFeatures?: (features: { name: string; version: string }[], callback: (error?: unknown) => void) => void } } }

export function metaRegionRequiresConsent() { return regionRequiresConsent; }
export function setMetaRegionRequiresConsent(required: boolean) {
  regionRequiresConsent = required;
  window.dispatchEvent(new Event("sooshii:consent"));
}

export function hasPrivacyOptOut() {
  if (typeof navigator === "undefined") return false;
  const settings = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  return settings.globalPrivacyControl === true || settings.doNotTrack === "1" || settings.msDoNotTrack === "1";
}

export function savedMetaConsent(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const choice = window.localStorage.getItem(CONSENT_KEY);
    if (choice === "yes") return true;
    if (choice === "no") return false;
  } catch { /* storage may be disabled */ }
  return null;
}

export function consentChoice(): boolean | null {
  if (typeof window === "undefined") return null;
  if (hasPrivacyOptOut()) return false;
  const shopifyChoice = window.Shopify?.customerPrivacy?.currentVisitorConsent();
  if (shopifyChoice?.marketing === "no" || shopifyChoice?.sale_of_data === "no") return false;
  const saved = savedMetaConsent();
  if (saved !== null) return saved;
  if (shopifyChoice?.marketing === "yes") return true;
  return regionRequiresConsent === false ? true : null;
}

function writeConsentCookie(allowed: boolean) {
  try { document.cookie = `sooshii_meta_consent=${allowed ? "yes" : "no"}; Max-Age=31536000; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`; } catch { /* storage may be disabled */ }
}

export function saveConsent(allowed: boolean) {
  try { window.localStorage.setItem(CONSENT_KEY, allowed ? "yes" : "no"); } catch { /* storage may be disabled */ }
  writeConsentCookie(allowed);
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
    }) as Fbq & { queue: unknown[][]; push?: Fbq; loaded?: boolean; version?: string };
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
  const initialized = window.fbq.getState?.().pixels?.some((pixel) => pixel.id === META_PIXEL_ID)
    || window.fbq.queue?.some((command) => command[0] === "init" && command[1] === META_PIXEL_ID);
  if (!initialized) window.fbq("init", META_PIXEL_ID);
}

export function variantContentId(gid: string): string | null {
  return /^gid:\/\/shopify\/ProductVariant\/(\d+)$/.exec(gid)?.[1] ?? null;
}

export function trackMeta(event: "PageView" | "ViewContent" | "Search" | "AddToCart", data?: Record<string, unknown>) {
  if (consentChoice() !== true) return;
  if (savedMetaConsent() === true) writeConsentCookie(true);
  const eventId = crypto.randomUUID();
  startMeta();
  window.fbq?.("trackSingle", META_PIXEL_ID, event, data, { eventID: eventId });
  if (process.env.NEXT_PUBLIC_META_CAPI_ENABLED === "true") {
    void fetch("/api/meta/events", {
      method: "POST", credentials: "same-origin", keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_name: event, event_id: eventId, event_source_url: window.location.href, custom_data: data }),
    }).catch(() => undefined);
  }
}

export function productData(variantId: string, price: Money, name: string) {
  const id = variantContentId(variantId);
  const value = Number(price.amount);
  if (!id || !Number.isFinite(value) || !price.currencyCode) return null;
  return { content_ids: [id], content_type: "product", content_name: name, value, currency: price.currencyCode };
}
