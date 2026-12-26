# Shopify Phase 1

The existing pages and cart still use the mock files under `lib/data/`. The Shopify adapter is an opt-in, server-only data source. It never substitutes mock data for an empty or failed Shopify response.

## Configuration and verification

Copy `.env.example` to `.env.local` and set `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` to the Headless storefront's **private Storefront API token**. Keep the variable server only. The store domain must be a `*.myshopify.com` hostname. `.env.local` is ignored by Git.

Run `npm run shopify:check` to make a read-only query against the store and list visible products and collections. This check uses the 2026-10 stable Storefront API. It reports GraphQL failures and never prints the token.

## Adapter contract

Server code can call `getCommerceAdapter("shopify")` or `getCommerceAdapter("mock")` from `lib/commerce/adapter.ts`. Both return the same typed products, collections, variants, money, availability, quantity, and media structure. Shopify catalog pages support cursors. Product media, variants, and linked collections are paginated until complete. `quantityAvailable` is `null` unless the optional inventory scope is enabled; `availableForSale` remains the source of stock availability.

For buyer-triggered server requests, pass a trusted client IP in `buyerIp`. The client validates it and forwards it in `Shopify-Storefront-Buyer-IP`. Static builds and background checks omit that header. Do not pass an untrusted browser-supplied header directly.

## Next integration steps

- Confirm the Shopify catalog and map verified content into the existing UI presentation types. Keep ratings and editorial claims tied to approved content.
- Switch server-rendered catalog reads to the Shopify adapter. Update client search and filters to use live data, with explicit empty and error states.
- Map each selected size to a real Shopify variant and validate quantity and availability before changing the cart.
- Implement Shopify Cart API totals, persistence, and hosted checkout in the later checkout phase.
