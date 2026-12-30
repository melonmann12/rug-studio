import "server-only";
import { storefrontQuery } from "./client";

export async function supportsShopPay(country: string): Promise<boolean> {
  const data = await storefrontQuery<{ paymentSettings: { supportedDigitalWallets: string[] } }>(
    "query StorefrontShopPaySupport($country: CountryCode!) @inContext(country: $country) { paymentSettings { supportedDigitalWallets } }",
    { country },
  );
  return data.paymentSettings.supportedDigitalWallets.includes("SHOPIFY_PAY");
}
