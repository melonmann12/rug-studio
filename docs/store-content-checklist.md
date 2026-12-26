# Store content launch checklist

The footer, support pages, and policy drafts are implemented. The items below require owner confirmation or production integration before the storefront can accept orders. Configuration lives in `lib/config/store.ts`; draft policy copy lives in `lib/data/policies.ts`.

| Item | Current implementation | Pending decision |
| --- | --- | --- |
| Final brand name | SOOSHII is used throughout the storefront | Confirm any legal or customer-facing launch requirements |
| Store domain | Hidden / unset | Confirm production domain |
| Legal business operator | Confirmed: Dang Tran LLC, Wyoming, USA; disclosed in footer and policy pages | No further operator confirmation needed; legal policy text still needs approval |
| Customer support email | Unset; Contact page fallback | Confirm a working SOOSHII support address and connect contact form |
| Social media | No links shown | Confirm owned account URLs |
| Payment methods | Local SVGs are shown as a preview; no live checkout is connected | Confirm methods actually available in Shopify checkout and configure the displayed list |
| Shop Pay Installments | Product detail installment line is disabled | Confirm SOOSHII eligibility and availability before enabling in production |
| Shop profile | Optional URL is unset in store configuration | Confirm an owned RUG STUDIO Shop profile before linking |
| Production timelines | Draft wording only | Confirm by product or variant |
| Shipping timelines | Draft wording only | Confirm by destination and service |
| Shipping destinations and rates | No commitments | Confirm destinations, rates, taxes, duties, and any thresholds |
| Return eligibility | Draft wording only | Approve eligible items, condition, window, and shipping costs by market |
| Cancellation policy | Draft wording only | Approve conditions and timing |
| Damaged-item policy | Draft wording only | Approve evidence, contact path, deadlines, and remedies |
| Refund policy | Draft wording only | Approve refund method and expected processing details |
| Custom rug terms | Inquiry form previews locally | Approve pricing, design rights, cancellation, and return terms |
| Tracking provider | Interface placeholder; no lookups | Select provider and notification workflow |
| Newsletter provider | Email validation and honest development notice | Select provider, consent records, and unsubscribe workflow |
| Image upload and retention | Browser preview only; no upload | Approve storage, access, deletion, and retention before enabling submissions |
| Privacy and legal approval | All policy pages visibly marked draft | Legal review for served markets; approve terms, privacy, shipping, returns, and effective dates |

Current cart persistence uses browser `localStorage` under `rug-studio-shop`. The storefront has no live checkout or payment processing. The `/shipping-returns` legacy route redirects to `/shipping-policy`; `/cart` retains its existing bag-opening redirect.

## Shopify Storefront API handoff

- Keep `lib/data/homepage.ts`, `lib/data/catalog.ts`, and `lib/data/productReviews.ts` as mock presentation data. Add a separate production commerce adapter and map Shopify products, collections, media, prices, and availability into the existing UI types.
- Replace synthesized `productId:size` cart variant IDs with Shopify variant IDs. Map each size option to a real variant, its own price and availability, and validate quantities against inventory. Product cards currently quick-add the mock default size.
- Replace local price parsing and subtotal calculation with Shopify money fields and Cart API totals. Persist and reconcile a Shopify cart ID, then retrieve its current checkout URL. The current hosted checkout function is a disconnected placeholder.
- Confirm product copy, artwork, gallery media, comparison prices, ratings, and reviews before launch. The current gallery shows only each product's own illustration because no verified alternate views are available.
- Connect contact and custom-rug form delivery, reference-image storage and retention, newsletter consent, and tracking separately; these flows currently validate or preview locally only.
