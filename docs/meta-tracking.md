# Meta tracking ownership

The SOOSHII storefront sends PageView, ViewContent, Search, and AddToCart from the browser. When `NEXT_PUBLIC_META_CAPI_ENABLED=true` and the server has `META_CAPI_ACCESS_TOKEN`, it also sends the same events through SOOSHII's Conversions API route. Each browser event uses a UUID `eventID` that the server copy uses as `event_id`, with the same event name and product data. Product events use the numeric portion of the Shopify `ProductVariant` GID as `content_ids`. AddToCart fires only after Shopify confirms the cart mutation. The pixel script loads asynchronously when marketing tracking is allowed. The CAPI token stays server-side.

Vercel's country header determines whether the visitor sees a compact opt-in banner. The banner appears in EEA countries, the UK, Switzerland, Brazil, and Canada when no choice is saved. An unknown country also requires a choice. Elsewhere, tracking starts by default unless the visitor previously declined. Saved storefront choices, available Shopify privacy choices, Global Privacy Control, and Do Not Track are respected. A visitor can change the storefront choice on the Privacy Policy page. SOOSHII records its explicit choice in a first-party cookie so the CAPI route can enforce consent as well as the browser. The route rejects opt-out headers and events without a choice in consent-required or unknown regions.

Shopify's connected Facebook & Instagram app owns InitiateCheckout on normal Shopify checkout and Purchase on its thank-you page. The storefront does not send browser or CAPI copies of either event because it cannot share Shopify's event ID. Checkout and Shop Pay never wait for or fail because of tracking. The product page's Shop Pay button opens `shop.app`, where Shopify Web Pixels do not currently emit InitiateCheckout; a completed Shop Pay order returns to Shopify's thank-you page for Purchase.

Validation in the Shopify and Meta dashboards remains necessary:

1. Confirm pixel `938429709263370` is the one selected in Facebook & Instagram and that checkout customer events are active.
2. In Meta Commerce Manager, compare a catalog item's **ID** with its numeric Shopify variant ID. If the catalog uses another ID format, adjust `variantContentId` before using dynamic product ads.
3. With test consent, use Meta Events Manager Test Events to inspect a product view, search, add to cart, checkout start, and a test order. Confirm one InitiateCheckout and one Purchase, with the same currency and item IDs as Shopify checkout. Confirm Shopify's browser and server Purchase copies are deduplicated in Events Manager.
4. Decline marketing consent and confirm the storefront makes no request to `connect.facebook.net` or `facebook.com/tr`.

`node --experimental-strip-types scripts/verify-meta-checkout.mjs` checks a live variant, Shopify cart price and currency, and the HTTPS checkout handoff without placing an order. It cannot confirm a Purchase event; that needs a test order and access to the connected dashboards.

## Production investigation

On `www.sooshii.com`, a browser session with standard Chrome signals loaded `fbevents.js` and sent PageView, ViewContent, and AddToCart requests to `www.facebook.com/tr/`, all with HTTP 200. The product events carried the same numeric Shopify variant ID, value 79, and currency USD. The pixel state contained one instance of the configured ID. An unmodified automated headless Chrome session loaded the script but did not send tracking requests because Meta detects automation signals; that result should not be used to judge real visitor delivery. A successful request to Meta's endpoint does not establish that a particular Events Manager account displays it.

The region policy is live on the production domain. The regional API reads Vercel's country header and returns a non-cacheable response. Tests cover the opt-in regions, other regions, saved refusal, browser opt-out, and duplicate initialization.

## Checkout investigation

On the deployed site, normal checkout opened the store's Shopify checkout domain. Shopify's checkout pixel sandbox loaded and sent one `InitiateCheckout` request for pixel `938429709263370` to Meta; the browser received HTTP 200. Shop Pay opened `shop.app` and emitted no `InitiateCheckout` request before payment, matching Shopify's documented Shop Pay Web Pixel limitation. Neither path was completed as a purchase.

The deployed version stores storefront consent only in local storage. In a separate production browser test, explicitly declining marketing tracking stopped storefront product events, but normal checkout still sent `InitiateCheckout` to Meta with HTTP 200. The two domains also set separate Meta browser cookies.

ASHPIA's read-only reference initializes Shopify Customer Privacy and records choices using `setTrackingConsent` with a **public** Storefront API token and checkout/storefront domains. SOOSHII now has a local public token configuration and a code path for that API; the private Storefront token remains server-side. SOOSHII's consent script exposes `customerPrivacy` directly, so the code supports that and the `loadFeatures` form used by ASHPIA.

Live diagnostic injection on `www.sooshii.com` confirmed that `setTrackingConsent` returned successfully and `currentVisitorConsent()` became `no` for analytics, marketing, preferences, and sale of data. Shopify set `_tracking_consent` on `.sooshii.com`. Nevertheless, checkout on `wr7m8t-bw.myshopify.com` still sent one HTTP 200 `InitiateCheckout`; it had separate Shopify cookies. The consent cookie cannot be shared across those two registrable domains. A Shopify checkout subdomain under `sooshii.com`, such as `checkout.sooshii.com`, is needed for the domains to share consent. SOOSHII now attempts Shopify consent synchronization without delaying or hiding either checkout path; the cross-domain limitation remains until Shopify's checkout domain is changed.

Set `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` to the public Storefront API token and `NEXT_PUBLIC_SHOPIFY_CHECKOUT_DOMAIN` to the actual Shopify checkout host in Vercel for production and previews. The private Storefront token stays server-side. For a preview deployment, set `META_CAPI_ACCESS_TOKEN`, `NEXT_PUBLIC_META_CAPI_ENABLED=true`, and optionally `META_TEST_EVENT_CODE`; keep the enable flag off in production until preview verification. Check browser event IDs against CAPI event IDs and product data in network requests and Meta Test Events, including desktop and mobile. Verify that normal checkout and Shop Pay open with consent allowed and declined. Confirm Shopify Purchase and browser/server deduplication separately in Events Manager when an authorized test order is available; this work does not place a paid order.
