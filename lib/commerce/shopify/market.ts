import "server-only";
import { cacheLife } from "next/cache";
import { storefrontQuery } from "./client";

export type MarketCountry = { isoCode: string; name: string };
const COUNTRY_CODE = /^[A-Z]{2}$/;

export function defaultCountry() {
  const code = (process.env.SHOPIFY_DEFAULT_COUNTRY ?? "US").trim().toUpperCase();
  if (!COUNTRY_CODE.test(code)) throw new Error("SHOPIFY_DEFAULT_COUNTRY must be a two-letter country code.");
  return code;
}

export async function availableCountries(): Promise<MarketCountry[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const data = await storefrontQuery<{ localization: { availableCountries: MarketCountry[] } }>(
    "query StorefrontCountries { localization { availableCountries { isoCode name } } }",
  );
  return data.localization.availableCountries;
}

export function resolveCountry(candidate: string | undefined, countries: MarketCountry[]) {
  const supported = new Set(countries.map((country) => country.isoCode));
  const fallback = defaultCountry();
  if (!supported.has(fallback)) throw new Error(`Default storefront country ${fallback} is not enabled in Shopify Markets.`);
  const requested = candidate?.toUpperCase();
  return requested && COUNTRY_CODE.test(requested) && supported.has(requested) ? requested : fallback;
}
