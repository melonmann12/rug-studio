# Meta tracking ownership

The SOOSHII storefront sends PageView, ViewContent, Search, and AddToCart from the browser. Product events use the numeric portion of the Shopify `ProductVariant` GID as `content_ids`. AddToCart fires only after Shopify confirms the cart mutation. The pixel script loads asynchronously when marketing tracking is allowed. No custom Conversions API request is sent.

Vercel's country header determines whether the visitor sees a compact opt-in banner. The banner appears in EEA countries, the UK, Switzerland, Brazil, and Canada when no choice is saved. An unknown country also requires a choice. Elsewhere, tracking starts by default unless the visitor previously declined. Saved storefront choices, available Shopify privacy choices, Global Privacy Control, and Do Not Track are respected. A visitor can change the storefront choice on the Privacy Policy page.

Shopify's connected Facebook & Instagram app owns InitiateCheckout and Purchase on Shopify hosted checkout. The storefront does not send either event, avoiding a second browser event without a shared deduplication ID. Shop Pay also reaches Shopify checkout directly.

Validation in the Shopify and Meta dashboards remains necessary:

1. Confirm pixel `938429709263370` is the one selected in Facebook & Instagram and that checkout customer events are active.
2. In Meta Commerce Manager, compare a catalog item's **ID** with its numeric Shopify variant ID. If the catalog uses another ID format, adjust `variantContentId` before using dynamic product ads.
3. With test consent, use Meta Events Manager Test Events to inspect a product view, search, add to cart, checkout start, and a test order. Confirm one InitiateCheckout and one Purchase, with the same currency and item IDs as Shopify checkout. Confirm Shopify's browser and server Purchase copies are deduplicated in Events Manager.
4. Decline marketing consent and confirm the storefront makes no request to `connect.facebook.net` or `facebook.com/tr`.

`node --experimental-strip-types scripts/verify-meta-checkout.mjs` checks a live variant, Shopify cart price and currency, and the HTTPS checkout handoff without placing an order. It cannot confirm a Purchase event; that needs a test order and access to the connected dashboards.

## Production investigation

On `www.sooshii.com`, a clean browser profile had no Meta requests before accepting the existing blanket banner. After accepting, `fbevents.js` and the pixel configuration both returned HTTP 200. A browser session with standard Chrome signals sent one PageView on the home page and one on the product page, then ViewContent and AddToCart requests to `www.facebook.com/tr/`. Both product events carried the same numeric Shopify variant ID, value 79, and currency USD. The pixel state contained one instance of the configured ID. An unmodified automated headless Chrome session loaded the script but did not send tracking requests because Meta detects automation signals; that result should not be used to judge real visitor delivery. A successful request to Meta's endpoint does not establish that a particular Events Manager account displays it.

The new region policy needs a deployment before its behavior can be checked on the production domain. The regional API reads Vercel's country header and returns a non-cacheable response. Tests cover the opt-in regions, other regions, saved refusal, browser opt-out, and duplicate initialization.
