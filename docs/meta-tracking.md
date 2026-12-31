# Meta tracking ownership

The SOOSHII storefront sends PageView, ViewContent, Search, and AddToCart from the browser after marketing consent. Product events use the numeric portion of the Shopify `ProductVariant` GID as `content_ids`. AddToCart fires only after Shopify confirms the cart mutation. The pixel script loads asynchronously after consent. No custom Conversions API request is sent.

Shopify's connected Facebook & Instagram app owns InitiateCheckout and Purchase on Shopify hosted checkout. The storefront does not send either event, avoiding a second browser event without a shared deduplication ID. Shop Pay also reaches Shopify checkout directly.

Validation in the Shopify and Meta dashboards remains necessary:

1. Confirm pixel `938429709263370` is the one selected in Facebook & Instagram and that checkout customer events are active.
2. In Meta Commerce Manager, compare a catalog item's **ID** with its numeric Shopify variant ID. If the catalog uses another ID format, adjust `variantContentId` before using dynamic product ads.
3. With test consent, use Meta Events Manager Test Events to inspect a product view, search, add to cart, checkout start, and a test order. Confirm one InitiateCheckout and one Purchase, with the same currency and item IDs as Shopify checkout. Confirm Shopify's browser and server Purchase copies are deduplicated in Events Manager.
4. Decline marketing consent and confirm the storefront makes no request to `connect.facebook.net` or `facebook.com/tr`.

`node --experimental-strip-types scripts/verify-meta-checkout.mjs` checks a live variant, Shopify cart price and currency, and the HTTPS checkout handoff without placing an order. It cannot confirm a Purchase event; that needs a test order and access to the connected dashboards.
