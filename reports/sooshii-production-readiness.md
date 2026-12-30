# SOOSHII production readiness and performance audit

This report records the performance audit and policy status at the time of its measurements. The customer-facing policies were revised afterward; current policy pages supersede the policy-status notes below.

## Measurement method

The baseline and final site were each built with Next.js 16.5.0 in production mode (`next build --webpack`, then `next start`). Lighthouse 13.9.1 ran against the local production server at `127.0.0.1:3100`: three mobile and three desktop runs on each of five pages. Results below are medians. Mobile interaction checks used headless Chrome at a 390 × 844 touch viewport. The [run data](./sooshii-lighthouse-runs.csv) records every Lighthouse result. These are local lab measurements, not Vercel or customer field metrics. Local TTFB is especially optimistic because it excludes internet and edge latency.

FCP, LCP, TBT, and TTFB are milliseconds; transfer is KiB. Each cell shows **before → after**.

| Page | Mode | Score | FCP | LCP | CLS | TBT | TTFB | Transfer |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Home | Mobile | 100→100 | 907→913 | 907→913 | 0→0 | 30→27 | 7→3 | 525→515 |
| Home | Desktop | 100→100 | 248→247 | 248→247 | 0→0 | 0→0 | 2→3 | 394→384 |
| Catalog | Mobile | 75→100 | 906→909 | 3553→1436 | 0.313→0 | 20→39 | 2→5 | 853→475 |
| Catalog | Desktop | 82→100 | 248→249 | 1043→769 | 0.330→0 | 0→0 | 2→3 | 548→490 |
| Keyboard Rugs collection | Mobile | 68→97 | 906→909 | 3557→2642 | 0.654→0 | 41→41 | 3→12 | 853→483 |
| Keyboard Rugs collection | Desktop | 77→100 | 246→246 | 246→802 | 0.686→0 | 0→0 | 2→2 | 551→495 |
| Crimson Lavender Eyes PDP | Mobile | 85→95 | 906→907 | 3622→2943 | 0.131→0 | 20→21 | 2→10 | 1408→654 |
| Crimson Lavender Eyes PDP | Desktop | 84→100 | 245→247 | 765→566 | 0.310→0 | 0→0 | 2→2 | 917→569 |
| Golden Spikes PDP | Mobile | 82→97 | 906→908 | 4071→2630 | 0.131→0 | 28→28 | 2→13 | 1557→700 |
| Golden Spikes PDP | Desktop | 84→100 | 246→247 | 797→625 | 0.310→0 | 0→0 | 2→2 | 998→581 |

The collection desktop LCP increased from 246 to 802 ms while its score rose because the original short loading shell shifted substantially. All other measured LCP medians were flat or improved. TBT remained low; the catalog mobile median rose by 19 ms.

## Changes and audit findings

- **Layout shift:** The catalog, collection, and PDP loading shells were shorter than the streamed Shopify content. Reserving a viewport of space removed measured CLS on all tested pages.
- **Product images:** The first visible catalog image now loads eagerly with high priority and a responsive `sizes` value. Lighthouse confirms its request is discoverable, eager, and high priority. The catalog mobile image transfer in one comparable run fell from about 445 to 142 KiB. Product detail pages no longer eagerly fetch hidden full-size gallery images; they retain real Shopify images and load the selected image. The tested PDP mobile transfer medians fell by 754 and 857 KiB.
- **JavaScript and hydration:** The measured mobile script transfer was about 172 KiB on Home, 187 KiB on Catalog, and 245 KiB on the Crimson PDP after changes. Lighthouse still estimates about 48 KiB of unused JavaScript. Client-side catalog filtering, cart UI, and reviews hydrate on their respective pages; no proven render loop was found in code review. Route-specific bundle splitting and React Profiler traces remain opportunities for a later pass.
- **Shopify and Judge.me:** Public products and collections already use five-minute revalidation. The public Shopify country list is now cached with the same policy, removing a repeated Storefront query from catalog, product, and cart request paths. Cart contents and checkout totals remain uncached. Judge.me rating requests now start when cards approach the viewport. In the two-page mobile interaction script, `/api/reviews` requests fell from 21 to 11; that script also visited more checkout state afterward, so total request counts across phases are not directly comparable. Judge.me still makes a product lookup and fetches published review pages per uncached product; its five-minute process-local cache is not a distributed cache. No N+1 Shopify product query was found in the catalog: product and collection data are fetched in pages, though PDP detail metadata can require extra Storefront calls.
- **Third-party scripts:** Shop Pay loads on eligible PDPs; 17TRACK loads only after a tracking request. No site-wide analytics or advertising script was found. The remaining Shop Pay widget cost is visible in PDP script transfer.
- **Private cart safety:** `/api/cart` returned `Cache-Control: private, no-store, max-age=0` in a live local response. Browser cart requests use `cache: "no-store"`; checkout re-reads the Shopify cart and validates available lines before returning the hosted checkout URL. Public country caching does not cache cart lines or totals.

## Mobile interaction checks

The script measured tap-to-DOM-update wall time on a mobile Chrome viewport. Load More took 80→70 ms, gallery selection 15→15 ms, variant selection 16→15 ms, and add-to-bag confirmation 1260→977 ms. The cart drawer opened. The final checkout tap returned HTTP 200 with an HTTPS hosted checkout URL in 213 ms; navigation was stopped before entering checkout, so no order was placed. Checkout handoff latency was not recorded in the baseline. Load More revealed products in place without a route request or page reload. These timings are local interaction samples, not field INP percentiles.

## Business and deployment items still unverified

- **Shipping claims:** The owner specified free shipping to the US, Canada, UK, Australia, and supported European destinations. These destinations are **not yet published as free-shipping claims** because no authorized Shopify Admin shipping-zone/rate view or export was available. [Shopify requires both an active market and a shipping zone with a rate](https://help.shopify.com/en/manual/international/shipping/shipping-zones). Confirm the actual zones, all rate conditions, and the European country list before publishing.
- **Returns and customs:** Confirm the change-of-mind return window, item condition, return shipping payer, custom/sale eligibility, precise start of the 48-hour cancellation window, issue-report deadline, refund-issuance deadline, and responsibility/timing for customs charges. The site states only the supplied terms and marks remaining details as pending. Mandatory consumer rights remain preserved.
- **Privacy and legal approval:** The Privacy Policy still describes some data-handling details as pending. Confirm provider list, retention periods, privacy request process, and an effective date before treating the policy set as approved.
- **Vercel:** No deployment URL, project connection, or Observability export was available. Active CPU, function invocations, production cache hit rates, real traffic TTFB, and external API call counts therefore **could not be verified**. This report does not substitute local Lighthouse results for those production metrics. Compare the deployment in [Vercel Observability](https://vercel.com/docs/observability/insights) once access is provided.

## Verification

Lint, TypeScript, all 43 commerce regression tests, and the optimized Webpack production build passed. Mobile Load More, gallery, variant, cart drawer, and checkout handoff were exercised against the production build. The local measurements do not verify payment completion or production Vercel behavior.
