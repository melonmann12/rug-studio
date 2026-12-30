/** Supply approved photography through environment values; empty slots use brand graphics. */
function photo(src: string | undefined, alt: string | undefined) {
  const path = src?.trim();
  const description = alt?.trim();
  if (!path || !description) return null;
  if (!/^\/images\/[a-z0-9/_-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(path)
    && !/^https:\/\/cdn\.shopify\.com\/s\/files\/[^\s]+\.(?:jpg|jpeg|png|webp|avif)(?:\?[^\s]*)?$/i.test(path)) return null;
  return { src: path, alt: description };
}

export const HOMEPAGE_IMAGES = {
  hero: photo(process.env.HOMEPAGE_HERO_PHOTO, process.env.HOMEPAGE_HERO_PHOTO_ALT),
  brand: photo(process.env.HOMEPAGE_BRAND_PHOTO, process.env.HOMEPAGE_BRAND_PHOTO_ALT),
  campaign: photo(process.env.HOMEPAGE_CAMPAIGN_PHOTO, process.env.HOMEPAGE_CAMPAIGN_PHOTO_ALT),
};
