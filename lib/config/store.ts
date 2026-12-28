/** Storefront configuration. Unconfirmed values stay private to the development checklist. */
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
  socialLinks: [] as { label: string; href: string }[],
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
    approved: false,
    effectiveDate: null as string | null,
    productionTime: null as string | null,
    shippingTimes: null as string | null,
    shippingDestinations: null as string | null,
    shippingRates: null as string | null,
    returnEligibility: null as string | null,
    cancellationTerms: null as string | null,
    damagedItemTerms: null as string | null,
    refundTerms: null as string | null,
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
