"use client";

import { createElement, useEffect, useState, type CSSProperties } from "react";
import Script from "next/script";
import { shopPayVariant } from "@/lib/commerce/shopify/shop-pay-variant";
import { syncSavedShopifyConsent } from "@/lib/analytics/shopify-privacy";

const SHOP_PAY_SCRIPT = "https://cdn.shopify.com/shopifycloud/shop-js/modules/v2/loader.pay-button.esm.js";

export function ShopPayButton({ storeUrl, variantId }: { storeUrl: string; variantId: string }) {
  const [privacyReady, setPrivacyReady] = useState(false);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    syncSavedShopifyConsent().then(() => { if (active) setPrivacyReady(true); })
      .catch((error) => { if (active) setPrivacyError(error instanceof Error ? error.message : "Privacy settings are unavailable."); });
    return () => { active = false; };
  }, []);
  const variant = shopPayVariant(variantId);
  if (!variant) return null;
  if (privacyError) return <p role="status" className="font-body text-sm">Shop Pay is unavailable: {privacyError}</p>;
  if (!privacyReady) return <div className="h-[46px]" aria-busy="true" />;

  return <div className="box-border flex h-[46px] w-full items-center border border-ink-black bg-[#5433eb] has-[shop-pay-button:hover]:bg-[#4524db]" style={{ "--shop-pay-button-width": "100%", "--shop-pay-button-border-radius": "0px" } as CSSProperties}>
    <Script src={SHOP_PAY_SCRIPT} type="module" strategy="afterInteractive" />
    {createElement("shop-pay-button", { key: variant, "store-url": storeUrl, variants: variant, style: { display: "block", width: "100%" } })}
  </div>;
}
