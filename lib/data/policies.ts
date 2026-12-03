import type { PolicySection } from "@/components/layout/PolicyLayout";

export const SHIPPING_SECTIONS: PolicySection[] = [
  { id: "processing", title: "Production and processing times", paragraphs: ["Rug preparation times can differ by product and size. Confirmed production and dispatch estimates will be shown before a live order can be placed. No fixed processing window has been approved yet."] },
  { id: "times", title: "Estimated shipping times", paragraphs: ["Transit estimates will depend on the destination and service offered at checkout. These are not confirmed for the development storefront. Any future estimate will be separate from preparation time."] },
  { id: "destinations", title: "Shipping destinations", paragraphs: ["The locations served by RUG STUDIO have not been finalized. Available destinations will be confirmed during the live checkout setup."] },
  { id: "rates", title: "Shipping rates", paragraphs: ["Shipping charges and any free-shipping thresholds have not been approved. Rates will be provided before payment in the hosted checkout when commerce is connected."] },
  { id: "customs", title: "International customs and duties", paragraphs: ["International orders may involve import charges or local taxes. Whether these are collected at checkout or upon delivery must be confirmed for each destination before launch."] },
  { id: "issues", title: "Delivery issues", paragraphs: ["If a live order is damaged, incorrect, or appears missing, contact customer support with your order details and any helpful photographs. The resolution process and deadlines are awaiting approval."], links: [{ label: "Contact us", href: "/contact" }, { label: "Returns and refunds", href: "/returns" }] },
  { id: "tracking", title: "Order tracking", paragraphs: ["When a tracking number is available after dispatch, it can be used to follow the shipment. The tracking provider and notification process have not been connected yet."], links: [{ label: "Track order", href: "/track-order" }] },
  { id: "support", title: "Customer support", paragraphs: ["Questions about delivery can be sent through the Contact page. The current contact form is a development preview and does not deliver messages."], links: [{ label: "Contact us", href: "/contact" }] },
];

export const RETURNS_SECTIONS: PolicySection[] = [
  { id: "cancellations", title: "Order cancellations", paragraphs: ["The period and conditions for cancelling an order have not been approved. Please review the final policy before placing a live order."] },
  { id: "eligibility", title: "Return eligibility", paragraphs: ["Eligible products, conditions, timeframes, and any return shipping costs remain to be confirmed. This draft does not promise a particular return window or free returns."] },
  { id: "requests", title: "Return requests", paragraphs: ["The live return request process will be documented here once support operations are ready. Do not send a rug to an unconfirmed address. For questions, use the Contact page."], links: [{ label: "Contact us", href: "/contact" }] },
  { id: "custom", title: "Custom and personalized rugs", paragraphs: ["Any special terms for custom rugs require approval and must be communicated before purchase. Applicable consumer rights may still apply regardless of customization."], links: [{ label: "Custom rugs", href: "/custom-rugs" }] },
  { id: "damaged", title: "Damaged or incorrect items", paragraphs: ["If an item arrives damaged or differs from the order, contact support with the order details and photographs when possible. The assessment and remedy process will be finalized before launch."] },
  { id: "refunds", title: "Refund processing", paragraphs: ["Refund methods and processing times are not yet confirmed. Any approved refund will be explained through the future live support process."] },
  { id: "support", title: "Customer support", paragraphs: ["For return questions, use the Contact page. The current form is a frontend preview and does not yet send messages."], links: [{ label: "Contact us", href: "/contact" }] },
  { id: "rights", title: "Applicable consumer rights", paragraphs: ["Nothing in this draft is intended to limit rights that apply under relevant consumer law. Final terms require review for each market served."] },
];

export const PRIVACY_SECTIONS: PolicySection[] = [
  { id: "introduction", title: "Introduction", paragraphs: ["This draft describes the current development storefront and planned commerce features. It must be reviewed and updated before live customer data is processed."] },
  { id: "collected", title: "Information collected", paragraphs: ["This frontend accepts search terms, cart selections, and information entered into inquiry forms. The current inquiry forms are previews and do not send information to a backend."] },
  { id: "used", title: "How information is used", paragraphs: ["Current browser state supports browsing and a local shopping bag. Future order, support, and fulfillment uses will be documented when services are selected and connected."] },
  { id: "cart", title: "Cart and storefront data", paragraphs: ["The shopping bag stores product and size identifiers with quantities in your browser so it remains after navigation or refresh. It does not create an order or initiate a payment."] },
  { id: "storage", title: "Cookies and local storage", paragraphs: ["The current cart uses browser localStorage. No analytics or advertising provider is declared here because none has been confirmed for this storefront. Any additional storage will require a reviewed notice."] },
  { id: "shopify", title: "Shopify and hosted checkout", paragraphs: ["Shopify checkout is planned but not connected. Before launch, this policy will identify the checkout service, data shared with it, and relevant provider policies."] },
  { id: "marketing", title: "Marketing communications", paragraphs: ["The newsletter form currently validates an email address locally and displays a preview notice. It does not subscribe or save the address. A live service, consent process, and unsubscribe mechanism remain to be configured."] },
  { id: "uploads", title: "Custom rug reference images", paragraphs: ["Selected reference images are previewed locally in your browser. They are not uploaded by the current form. Any future image storage and deletion process will be disclosed before it is enabled."] },
  { id: "providers", title: "Third-party service providers", paragraphs: ["Production providers for payment, marketing, tracking, analytics, and inquiry handling have not all been selected. This section must be completed before those services launch."] },
  { id: "retention", title: "Data retention", paragraphs: ["No production retention schedule has been approved. Locally stored cart data remains in the browser until it is cleared by the shopper or browser, subject to browser settings."] },
  { id: "rights", title: "Customer privacy rights", paragraphs: ["Privacy rights vary by location. The final policy will explain how to make applicable access, correction, or deletion requests once a live support channel and data flows are confirmed."] },
  { id: "contact", title: "Contact information", paragraphs: ["A dedicated support email has not been confirmed for RUG STUDIO. The Contact page is currently a development-only form preview."], links: [{ label: "Contact page", href: "/contact" }] },
  { id: "updates", title: "Policy updates", paragraphs: ["When this policy is approved, an effective date will be shown here. Material changes to live data processing will require an updated notice."] },
];

export const TERMS_SECTIONS: PolicySection[] = [
  { id: "use", title: "Storefront use", paragraphs: ["This development storefront is a preview. Product browsing and bag interactions do not create an order or contract."] },
  { id: "products", title: "Product information", paragraphs: ["Product descriptions, images, dimensions, materials, and variants should be checked against the final live catalog before purchase. Mock catalog details are subject to confirmation."] },
  { id: "handmade", title: "Handmade product characteristics", paragraphs: ["Where a rug is described as handmade, small differences in form, pattern, dimensions, color, or texture may occur. Confirmed product specifications and care details will accompany live listings."] },
  { id: "pricing", title: "Pricing and availability", paragraphs: ["Current catalog prices and availability are development data. Final prices, currency, taxes, and availability will be confirmed in the live store before payment."] },
  { id: "orders", title: "Orders and payment", paragraphs: ["Shopify-hosted checkout is planned but not connected. No payment can be made through the current storefront. Live order acceptance and payment terms will be added before launch."] },
  { id: "custom", title: "Custom rug requests", paragraphs: ["The custom rug form currently previews an inquiry locally and does not send it. Future design approval, pricing, and production terms require owner review."], links: [{ label: "Custom rugs", href: "/custom-rugs" }] },
  { id: "designs", title: "Customer-provided designs and images", paragraphs: ["Reference images currently remain local to the form preview. Terms for rights to use customer-provided materials in a future custom order require legal review before submissions are accepted."] },
  { id: "shipping", title: "Shipping and delivery", paragraphs: ["Shipping destinations, charges, preparation times, and transit estimates are not yet approved."], links: [{ label: "Shipping policy", href: "/shipping-policy" }] },
  { id: "returns", title: "Returns and refunds", paragraphs: ["Cancellation, return, and refund conditions are being finalized. Applicable consumer rights remain unaffected by this draft."], links: [{ label: "Returns and refunds", href: "/returns" }] },
  { id: "property", title: "Intellectual property", paragraphs: ["Storefront copy, graphics, and imagery should be used only with appropriate rights. Specific ownership and permitted-use terms require legal review."] },
  { id: "updates", title: "Policy updates", paragraphs: ["Approved terms and their effective date will be published before live checkout is enabled. See the privacy draft for planned data handling."], links: [{ label: "Privacy policy", href: "/privacy-policy" }] },
  { id: "contact", title: "Contact information", paragraphs: ["A RUG STUDIO support address has not been confirmed. The Contact page is currently a development-only form preview."], links: [{ label: "Contact page", href: "/contact" }] },
];
