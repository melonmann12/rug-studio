/** The Storefront Cart API will supply this URL after Shopify is connected. */
export function getHostedCheckoutUrl(): string | null {
  return null;
}

export function beginHostedCheckout(checkoutUrl: string | null): { ready: boolean; message: string } {
  if (!checkoutUrl) {
    return { ready: false, message: "Development preview: Shopify checkout is not connected. No order was placed." };
  }
  let url: URL;
  try {
    url = new URL(checkoutUrl);
  } catch {
    return { ready: false, message: "The checkout URL is unavailable. No order was placed." };
  }
  if (url.protocol !== "https:") {
    return { ready: false, message: "The checkout URL is unavailable. No order was placed." };
  }
  window.location.assign(url.toString());
  return { ready: true, message: "Opening hosted checkout." };
}
