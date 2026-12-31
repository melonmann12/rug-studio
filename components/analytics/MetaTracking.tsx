"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { consentChoice, metaRegionRequiresConsent, saveConsent, setMetaRegionRequiresConsent, trackMeta } from "@/lib/analytics/meta";
import { syncShopifyConsent } from "@/lib/analytics/shopify-privacy";

function subscribeConsent(callback: () => void) {
  window.addEventListener("sooshii:consent", callback);
  window.addEventListener("storage", callback);
  document.addEventListener("visitorConsentCollected", callback);
  return () => { window.removeEventListener("sooshii:consent", callback); window.removeEventListener("storage", callback); document.removeEventListener("visitorConsentCollected", callback); };
}

function useConsent() { return useSyncExternalStore(subscribeConsent, consentChoice, () => null); }

export function MetaTracking() {
  const pathname = usePathname();
  const choice = useConsent();
  const requiresConsent = useSyncExternalStore(subscribeConsent, metaRegionRequiresConsent, () => null);
  const lastPage = useRef<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const choose = (allowed: boolean) => {
    saveConsent(allowed);
    void syncShopifyConsent(allowed).then(() => setSyncError(null)).catch((error) => setSyncError(error instanceof Error ? error.message : "Checkout privacy settings are unavailable."));
  };
  useEffect(() => {
    if (choice !== null || requiresConsent !== null) return;
    const controller = new AbortController();
    fetch("/api/privacy/region", { cache: "no-store", signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Region unavailable"); return response.json() as Promise<{ requiresConsent: boolean }>; })
      .then((data) => setMetaRegionRequiresConsent(data.requiresConsent))
      .catch(() => { if (!controller.signal.aborted) setMetaRegionRequiresConsent(true); });
    return () => controller.abort();
  }, [choice, requiresConsent]);
  useEffect(() => {
    if (choice !== true) { lastPage.current = null; return; }
    if (lastPage.current === pathname) return;
    lastPage.current = pathname;
    trackMeta("PageView");
  }, [choice, pathname]);
  if (syncError) return <aside className="fixed bottom-3 left-3 right-3 z-[100] mx-auto max-w-md border border-ink-black bg-white p-3 shadow-lg" role="status">{syncError} <a className="underline" href="/privacy-policy">Privacy settings</a></aside>;
  if (choice !== null || requiresConsent !== true) return null;
  return <aside className="fixed bottom-3 left-3 right-3 z-[100] mx-auto max-w-md border border-ink-black bg-white p-3 shadow-lg" aria-label="Marketing cookies">
    <p className="font-body text-sm">Allow Meta marketing tracking? See our <a className="underline" href="/privacy-policy">Privacy Policy</a>.</p>
    <div className="mt-2 flex gap-2 text-sm"><button type="button" className="border border-ink-black px-3 py-1.5" onClick={() => choose(false)}>Decline</button><button type="button" className="bg-ink-black px-3 py-1.5 text-white" onClick={() => choose(true)}>Allow</button></div>
  </aside>;
}

export function MetaConsentSettings() {
  const choice = useConsent();
  const [syncError, setSyncError] = useState(false);
  const choose = (allowed: boolean) => {
    saveConsent(allowed);
    void syncShopifyConsent(allowed).then(() => setSyncError(false)).catch(() => setSyncError(true));
  };
  return <div className="border-t border-light-outline-variant py-6 font-body text-body-md"><p>Marketing tracking: {choice === true ? "Allowed" : choice === false ? "Declined" : "No choice saved"}</p><div className="mt-3 flex gap-3"><button type="button" className="border border-ink-black px-4 py-2" onClick={() => choose(false)}>Decline</button><button type="button" className="border border-ink-black px-4 py-2" onClick={() => choose(true)}>Allow</button></div>{syncError && <p role="status">Your checkout privacy choice could not be saved. Please try again.</p>}</div>;
}
