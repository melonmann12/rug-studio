import type { ProductItem } from "@/lib/types/store";
import type { CommerceProduct, CommerceVariant, Money } from "./types";

export type DisplayProduct = ProductItem | CommerceProduct;

export function isLiveProduct(product: DisplayProduct): product is CommerceProduct {
  return "variants" in product;
}

export function preferredVariant(product: CommerceProduct): CommerceVariant | null {
  return product.variants.find((variant) => variant.availableForSale) ?? product.variants[0] ?? null;
}

export function selectedVariant(product: CommerceProduct, selected: Record<string, string>): CommerceVariant | null {
  return product.variants.find((variant) => variant.selectedOptions.every((option) => selected[option.name] === option.value)) ?? null;
}

export function formatMoney(money: Money): string {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: money.currencyCode }).format(amount);
}

export function displayImage(product: CommerceProduct, variant = preferredVariant(product)) {
  return variant?.image ?? product.media.find((media) => media.image)?.image ?? null;
}
