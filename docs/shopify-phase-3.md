# Shopify Cart API and checkout

When `NEXT_PUBLIC_COMMERCE_MODE=shopify`, the existing bag drawer uses `/api/cart`. The server uses the private Storefront API token and API version 2026-10. Shopify supplies all cart lines, quantities, discounts and totals. The browser receives a public cart view; the full cart ID stays in the `sooshii_shopify_cart` HttpOnly, SameSite=Lax cookie. Shopify cart requests and HTTP responses are never cached. Mock mode keeps the original local cart and does not call `/api/cart`.

The Headless storefront token needs `unauthenticated_read_checkouts` and `unauthenticated_write_checkouts` cart permissions. The route supports cart retrieval and the `add`, `update`, `remove`, and `checkout` commands. An add creates a cart when needed. A missing or expired cart clears the cookie; adding an item then creates a new one. Cart mutation user errors stop the operation, warnings are shown in the drawer, and the drawer reloads from Shopify after a failed mutation. Calls are serialized in the browser across tabs where Web Locks is available and on a server instance by cart ID. Distributed deployments should use a shared lock if stronger cross-instance ordering is required.

Checkout requests the current `checkoutUrl` from Shopify at click time, validates HTTPS, and redirects to that URL. No custom checkout or Shop Pay shortcut is used. The accelerated Shop Pay flow remains absent until a genuine supported integration is confirmed. The footer hides the Shop Pay mark unless its configuration is confirmed.

## Validation

Run `npm run shopify:cart-check` in a network-enabled environment with `.env.local` configured. It uses the first product with at least three available variants, creates a test cart, adds all three variants, retrieves the cart, checks Shopify totals and the checkout URL, changes a quantity, then removes all lines. It never opens checkout or creates an order. It prints no cart ID, checkout URL, or token.

Also test the UI in desktop and mobile browsers: add each size from the product detail page, add from a card, refresh, navigate, adjust quantities, remove lines, and open checkout without submitting payment. Test sold-out variants and a simulated API outage. The connected store must be reachable to complete these checks.
