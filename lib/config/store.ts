/** Storefront configuration. */
export const STORE_CONFIG = {
  brandName: "SOOSHII",
  wordmark: "SOOSHII",
  copyrightYear: new Date().getFullYear(),
  storeDomain: null as string | null,
  legalOperator: {
    name: "Dang Tran LLC",
    jurisdiction: "Wyoming, USA",
    confirmedForStore: true,
  },
  shopProfileUrl: null as string | null,
  supportEmail: "hello@sooshii.com" as string | null,
  socialLinks: [
    { label: "Instagram", href: "https://www.instagram.com/sooshii.rugs/" },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61597548599377" },
  ] as { label: string; href: string }[],
  paymentMethods: {
    enabled: ["visa", "mastercard", "american-express", "discover", "diners", "elo", "jcb", "unionpay", "apple-pay", "google-pay", "shop-pay", "paypal"] as string[],
    shopPayInstallmentsConfirmed: false,
  },
  commerce: {
    shopifyConnected: false,
    trackingProvider: "17TRACK" as string | null,
    newsletterProvider: "Shopify" as string | null,
  },
  policy: {
    approved: true,
    effectiveDate: null as string | null,
    productionTime: "7–14 calendar days" as string | null,
    shippingTimes: "7–10 days, excluding Sundays" as string | null,
    shippingDestinations: "US, Canada, UK, Australia & Europe" as string | null,
    shippingRates: null as string | null,
    returnEligibility: null as string | null,
    cancellationTerms: "Full refund when requested within 48 hours of payment" as string | null,
    damagedItemTerms: "Individual review with reasonable order details and photographic evidence" as string | null,
    refundTerms: "Approved remedies may include replacement or partial/full refund; return shipping may be waived" as string | null,
    customRugTerms: null as string | null,
  },
} as const;

export function legalOperatorDisclosure() {
  const { brandName, legalOperator } = STORE_CONFIG;
  return legalOperator.confirmedForStore
    ? `${brandName} is operated by ${legalOperator.name}, ${legalOperator.jurisdiction}.`
    : null;
}

export const FOOTER_NAV = [
  { title: "EXPLORE", links: [
    { label: "HOME", href: "/" }, { label: "SHOP ALL", href: "/products" },
    { label: "COLLECTIONS", href: "/collections" }, { label: "CUSTOM RUGS", href: "/custom-rugs" },
    { label: "ABOUT US", href: "/about" }, { label: "CONTACT", href: "/contact" },
    { label: "TRACK ORDER", href: "/track-order" },
  ] },
  { title: "CUSTOMER CARE", links: [
    { label: "SHOP WITH CONFIDENCE", href: "/shop-with-confidence" },
    { label: "SHIPPING", href: "/shipping-policy" }, { label: "RETURNS", href: "/returns" },
    { label: "PRIVACY", href: "/privacy-policy" }, { label: "TERMS", href: "/terms" },
    { label: "FAQ", href: "/faq" }, { label: "RUG CARE", href: "/rug-care" },
  ] },
] as const;
