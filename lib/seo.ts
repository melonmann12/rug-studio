export const SITE_ORIGIN = "https://www.sooshii.com";

export const PUBLIC_PAGES = [
  "/", "/about", "/collections", "/contact", "/custom-rugs", "/faq",
  "/privacy-policy", "/products", "/returns", "/rug-care",
  "/shipping-policy", "/shop-with-confidence", "/terms",
] as const;

export function isPreviewHost(host: string | null) {
  const hostname = (host ?? "").split(":")[0].toLowerCase();
  return hostname === "staging.sooshii.com" || hostname.endsWith(".vercel.app");
}
