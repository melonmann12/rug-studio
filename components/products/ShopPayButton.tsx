"use client";

import { createElement, useRef, type CSSProperties } from "react";
import Script from "next/script";
import { shopPayVariant } from "@/lib/commerce/shopify/shop-pay-variant";
import { syncSavedShopifyConsent } from "@/lib/analytics/shopify-privacy";
import { trackGA4 } from "@/lib/analytics/ga4";
import { variantContentId } from "@/lib/analytics/meta";
import type { Money } from "@/lib/commerce/types";

const SHOP_PAY_SCRIPT = "https://cdn.shopify.com/shopifycloud/shop-js/modules/v2/loader.pay-button.esm.js";

export function ShopPayButton({ storeUrl, variantId, price, productTitle, variantTitle }: { storeUrl: string; variantId: string; price: Money; productTitle: string; variantTitle: string }) {
  const variant = shopPayVariant(variantId);
  const lastTracked = useRef(0);
  if (!variant) return null;

  const trackCheckout = () => {
    const id = variantContentId(variantId);
    const value = Number(price.amount);
    if (!id || !Number.isFinite(value) || Date.now() - lastTracked.current < 3000) return;
    if (trackGA4("begin_checkout", { currency: price.currencyCode, value, items: [{ item_id: id, item_name: productTitle, item_variant: variantTitle, price: value, quantity: 1 }] })) lastTracked.current = Date.now();
  };

  return <div onClickCapture={trackCheckout} onPointerDownCapture={() => { trackCheckout(); void syncSavedShopifyConsent().catch(() => undefined); }} onKeyDownCapture={(event) => { if (event.key === "Enter" || event.key === " ") { trackCheckout(); void syncSavedShopifyConsent().catch(() => undefined); } }} className="box-border flex h-[46px] w-full items-center border border-ink-black bg-[#5433eb] has-[shop-pay-button:hover]:bg-[#4524db]" style={{ "--shop-pay-button-width": "100%", "--shop-pay-button-border-radius": "0px" } as CSSProperties}>
    <Script src={SHOP_PAY_SCRIPT} type="module" strategy="afterInteractive" />
    {createElement("shop-pay-button", { key: variant, "store-url": storeUrl, variants: variant, style: { display: "block", width: "100%" } })}
  </div>;
}
