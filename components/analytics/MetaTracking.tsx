"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { consentChoice, saveConsent, trackMeta } from "@/lib/analytics/meta";

function subscribeConsent(callback: () => void) {
  window.addEventListener("sooshii:consent", callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener("sooshii:consent", callback); window.removeEventListener("storage", callback); };
}

function useConsent() { return useSyncExternalStore(subscribeConsent, consentChoice, () => null); }

export function MetaTracking() {
  const pathname = usePathname();
  const choice = useConsent();
  const lastPage = useRef<string | null>(null);
  useEffect(() => {
    if (choice !== true) { lastPage.current = null; return; }
    if (lastPage.current === pathname) return;
    lastPage.current = pathname;
    trackMeta("PageView");
  }, [choice, pathname]);
  if (choice !== null) return null;
  return <aside className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl border border-ink-black bg-white p-4 shadow-lg" aria-label="Marketing cookies">
    <p className="font-body text-body-md">SOOSHII uses Meta Pixel to measure visits and shopping activity. Allow marketing tracking? You can change your choice in our <a className="underline" href="/privacy-policy">Privacy Policy</a>.</p>
    <div className="mt-3 flex gap-3"><button type="button" className="border border-ink-black px-4 py-2" onClick={() => saveConsent(false)}>Decline</button><button type="button" className="bg-ink-black px-4 py-2 text-white" onClick={() => saveConsent(true)}>Allow</button></div>
  </aside>;
}

export function MetaConsentSettings() {
  const choice = useConsent();
  return <div className="border-t border-light-outline-variant py-6 font-body text-body-md"><p>Marketing tracking: {choice === true ? "Allowed" : choice === false ? "Declined" : "No choice saved"}</p><div className="mt-3 flex gap-3"><button type="button" className="border border-ink-black px-4 py-2" onClick={() => saveConsent(false)}>Decline</button><button type="button" className="border border-ink-black px-4 py-2" onClick={() => saveConsent(true)}>Allow</button></div></div>;
}
