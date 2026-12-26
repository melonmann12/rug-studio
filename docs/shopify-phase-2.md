# Shopify Phase 2 catalog mode

Set `NEXT_PUBLIC_COMMERCE_MODE=shopify` in `.env.local` to render the live catalog. Set it to `mock` for the existing development presentation; `mock` is also the default when the variable is absent. The mode flag contains no credential. The private Storefront token stays in server-only code.

Live mode uses Shopify data for homepage product cards and collection tiles, the catalog, product and collection routes, search, and related products. It reads every product and collection page from the Phase 1 adapter, then filters, sorts, and pages the loaded catalog in the browser. This is suitable for the current small catalog; a larger catalog should move filtering and pagination to Shopify queries before launch.

Product and collection reads are cached for 60 seconds in the browser-facing cache, revalidated on the server after 5 minutes, and expired after an hour. Live page sections wait for a request before fetching and show loading shells during navigation. API failures surface the existing route error page or a search-overlay error; they do not render mock products. Missing product and collection handles use the 404 page. Empty collections display an empty state.

Variant options, prices, images, and availability come from Shopify. Compare-at prices display only when greater than the variant price. Live mode does not show mock ratings or editorial reviews. All live purchase controls and the bag are disabled until the Shopify Cart API is implemented in Phase 3.

`availableForSale` supplies genuine product and variant availability. Numeric `quantityAvailable` is optional because Shopify requires a separate `unauthenticated_read_product_inventory` permission. Grant that permission to the Headless storefront token and set `SHOPIFY_READ_INVENTORY_QUANTITY=true` to fetch quantities. The quantity query runs only for the exact string `true`. If permission is missing, quantities remain `null` and the rest of the Shopify product still loads. All product media, variants, and linked collections are paginated when needed.

Next.js loads environment variables in order: process environment, environment-specific local file, `.env.local`, environment-specific file, then `.env`. Restart the development server after changing `.env.local`. Shopify catalog caches include the store domain and inventory-mode flag in their keys, so changing the flag after a restart does not reuse data cached under the other mode. The normal cache revalidation window still applies to catalog changes and newly granted inventory permissions.

Shopify CDN images are allowed through Next Image remote patterns. Product media without an image shows an explicit placeholder. Video and 3D media currently use their preview image; playback can be added later if those media types appear in the catalog.

Use `npm run shopify:check` for a read-only connection check, `npm run test:commerce` for variant edge cases, and `npm run lint`, `npx tsc --noEmit`, and `npm run build` for project checks.
