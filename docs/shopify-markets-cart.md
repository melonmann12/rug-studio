# Shopify Markets and cart verification

Run `npm run shopify:markets-verify` to test fresh Storefront carts in US, CA, GB, and AU. It requests Small, Medium, and Large at quantity one each, checks contextual catalog and cart prices, line amounts, subtotal, tax, total, retrieval, country changes, and HTTPS checkout URLs. It creates no order and never opens checkout. It also tests a legacy VN cart and an explicit line quantity recovery. Cart IDs and checkout URLs are not printed.

The four fresh checkout URLs were HTTPS and distinct. Shopify can regenerate a checkout URL when a cart is retrieved, so checkout should use the current cart response. Shipping rates were not tested because no delivery address or hosted checkout was submitted.

## Live result after fulfillment location update

| Country | Fresh cart | Variants | Unit prices | Cart subtotal / total | Checkout URL |
| --- | --- | --- | --- | --- | --- |
| US | Pass | 1 each | $1 / $2 / $3 USD | $6 / $6 USD | HTTPS present |
| CA | Fail | 0 each | $1 / $2 / $3 USD | $0 / $0 USD | HTTPS present, empty cart |
| GB | Pass | 1 each | $1 / $2 / $3 USD | $6 / $6 USD | HTTPS present |
| AU | Pass | 1 each | $1 / $2 / $3 USD | $6 / $6 USD | HTTPS present |

Shopify reports `MERCHANDISE_OUT_OF_STOCK` for `Test - Small`, `Test - Medium`, and `Test - Large` on both fresh CA `cartCreate` and CA `cartLinesUpdate`. No `userErrors` are returned. All three variants report `availableForSale=true` in the CA catalog, but that signal does not guarantee fulfillable cart inventory. GB → US → GB and AU → US → AU preserve all three lines. CA → US → CA leaves all quantities at zero unless line quantities are explicitly updated after returning to US. The same explicit update restores a legacy VN cart in US from zero to one of each without warnings.

The storefront now requests that recovery update for existing zero or reduced lines after correcting the buyer country. Shopify validates the requested quantity. If the storefront country remains unavailable, the lines stay at zero and the bag presents them as unavailable.

CA's underlying fulfillment issue requires Shopify Admin review. Confirm that the stocked fulfillment location is in the shipping profile's location group serving Canada, that its Canada zone has a rate, and that all three variants have available inventory at that location. Shopify says buyers can purchase only inventory at locations that ship to their shipping zone. The Storefront token cannot inspect the Admin location, profile, or per-location inventory configuration. No Admin settings were changed during verification.

`SHOPIFY_DEFAULT_COUNTRY` sets the storefront country (US by default). Catalog `@inContext` and cart `buyerIdentity.countryCode` use it, including for carts with a previous country context. The bag has no country selector; Shopify Checkout collects the final shipping country.
