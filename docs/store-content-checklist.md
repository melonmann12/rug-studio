# Store content launch checklist

The footer, support pages, and policy drafts are implemented. The items below require owner confirmation or production integration before the storefront can accept orders. Configuration lives in `lib/config/store.ts`; draft policy copy lives in `lib/data/policies.ts`.

| Item | Current implementation | Pending decision |
| --- | --- | --- |
| Final brand name | Temporary RUG STUDIO | Confirm legal and customer-facing brand |
| Store domain | Hidden / unset | Confirm production domain |
| Legal business operator | Confirmed: Dang Tran LLC, Wyoming, USA; disclosed in footer and policy pages | No further operator confirmation needed; legal policy text still needs approval |
| Customer support email | Unset; Contact page fallback | Confirm a working RUG STUDIO support address and connect contact form |
| Social media | No links shown | Confirm owned account URLs |
| Payment methods | Local SVGs shown only as development previews; none enabled in production | Confirm methods actually available in Shopify checkout |
| Shop Pay Installments | Product detail line is a development preview only | Confirm RUG STUDIO eligibility and availability before enabling in production |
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
