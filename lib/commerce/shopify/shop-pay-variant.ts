/** Shopify's Shop Pay web component accepts numeric variant IDs with quantities. */
export function shopPayVariant(variantId: string): string | null {
  const numericId = /^gid:\/\/shopify\/ProductVariant\/(\d+)$/.exec(variantId)?.[1];
  return numericId ? `${numericId}:1` : null;
}
