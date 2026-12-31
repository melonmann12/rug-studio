// Locations where the storefront asks before loading advertising tracking.
// An unresolved location also requires a choice.
const OPT_IN_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL",
  "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH", "BR", "CA",
]);

export function regionRequiresMetaConsent(country: string | null): boolean {
  if (!country || !/^[A-Z]{2}$/.test(country)) return true;
  return OPT_IN_COUNTRIES.has(country);
}
