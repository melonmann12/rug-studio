export function canShareShopifyConsent(storefrontHost: string, checkoutHost: string): boolean {
  const storefrontRoot = storefrontHost.toLowerCase().replace(/^www\./, "");
  const checkout = checkoutHost.toLowerCase();
  return checkout === storefrontRoot || checkout.endsWith(`.${storefrontRoot}`);
}
