"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ga4Allowed, syncGA4Consent, trackGA4 } from "@/lib/analytics/ga4";

export function GA4Tracking() {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);
  useEffect(() => {
    const update = () => {
      syncGA4Consent();
      if (!ga4Allowed()) { lastPage.current = null; return; }
      const page = `${window.location.origin}${pathname}`;
      if (lastPage.current === page) return;
      if (trackGA4("page_view", { page_location: page, page_title: document.title })) lastPage.current = page;
    };
    update();
    window.addEventListener("sooshii:consent", update);
    window.addEventListener("storage", update);
    document.addEventListener("visitorConsentCollected", update);
    return () => {
      window.removeEventListener("sooshii:consent", update);
      window.removeEventListener("storage", update);
      document.removeEventListener("visitorConsentCollected", update);
    };
  }, [pathname]);
  return null;
}
