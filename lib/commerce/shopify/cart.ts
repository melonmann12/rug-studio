import "server-only";
import type { Money } from "../types";
import { ShopifyStorefrontError, storefrontQuery } from "./client";
import { CART_BUYER_IDENTITY_UPDATE, CART_CREATE, CART_LINES_ADD, CART_LINES_REMOVE, CART_LINES_UPDATE, CART_QUERY } from "./cart-queries";

export type PublicCartLine = {
  id: string; quantity: number; variantId: string; variantTitle: string; available: boolean;
  product: { handle: string; title: string }; image: { url: string; alt: string | null } | null;
  cost: { total: Money; each: Money; compareAt: Money | null; discounts: Money[] };
};
export type PublicCart = { countryCode: string; totalQuantity: number; lines: PublicCartLine[]; cost: { subtotal: Money; total: Money; tax: Money | null }; discountCodes: { code: string; applicable: boolean }[]; warnings: string[] };
type RawCart = {
  id: string; checkoutUrl: string; totalQuantity: number; buyerIdentity: { countryCode: string | null };
  cost: { subtotalAmount: Money; totalAmount: Money; totalTaxAmount: Money | null };
  discountCodes: { code: string; applicable: boolean }[];
  lines: { nodes: { id: string; quantity: number; cost: { totalAmount: Money; amountPerQuantity: Money; compareAtAmountPerQuantity: Money | null }; discountAllocations: { discountedAmount: Money }[]; merchandise: { id: string; title: string; availableForSale: boolean; selectedOptions: { name: string; value: string }[]; image: { url: string; altText: string | null } | null; product: { handle: string; title: string } } | null }[]; pageInfo: { hasNextPage: boolean } };
};
type CartPayload = { cart: RawCart | null; userErrors: { code: string | null; message: string; field: string[] | null }[]; warnings: { code: string; message: string }[] };
export class CartOperationError extends Error {
  constructor(message: string, public readonly code = "CART_ERROR") { super(message); this.name = "CartOperationError"; }
}
function assertCart(cart: RawCart | null): asserts cart is RawCart {
  if (!cart || !/^gid:\/\/shopify\/Cart\/[^?]+\?key=[^&]+/.test(cart.id)) throw new CartOperationError("The bag is no longer available. Please add your item again.", "INVALID_CART");
  if (cart.lines.pageInfo.hasNextPage) throw new CartOperationError("This bag has too many lines to display safely.", "CART_TOO_LARGE");
}
function safeMessage(message: string) {
  return message.replace(/gid:\/\/shopify\/Cart\/[^\s,;]+/g, "[cart]");
}
function unpack(payload: CartPayload | null): { cart: RawCart; warnings: string[] } {
  if (!payload) throw new CartOperationError("Shopify did not return a bag.");
  if (payload.userErrors.length) throw new CartOperationError(payload.userErrors.map((error) => safeMessage(error.message)).join(" "), payload.userErrors[0].code ?? "CART_ERROR");
  assertCart(payload.cart);
  return { cart: payload.cart, warnings: payload.warnings.map((warning) => safeMessage(warning.message)) };
}
export function publicCart(cart: RawCart, warnings: string[] = []): PublicCart {
  assertCart(cart);
  return { countryCode: cart.buyerIdentity.countryCode ?? "", totalQuantity: cart.totalQuantity, cost: { subtotal: cart.cost.subtotalAmount, total: cart.cost.totalAmount, tax: cart.cost.totalTaxAmount }, discountCodes: cart.discountCodes, warnings,
    lines: cart.lines.nodes.map((line) => ({
      id: line.id, quantity: line.quantity, variantId: line.merchandise?.id ?? "",
      variantTitle: line.merchandise?.selectedOptions.map((option) => option.value).join(" / ") || line.merchandise?.title || "Unavailable item",
      available: line.quantity > 0 && Boolean(line.merchandise?.availableForSale), product: line.merchandise?.product ?? { handle: "", title: "Unavailable item" },
      image: line.merchandise?.image ? { url: line.merchandise.image.url, alt: line.merchandise.image.altText } : null,
      cost: { total: line.cost.totalAmount, each: line.cost.amountPerQuantity, compareAt: line.cost.compareAtAmountPerQuantity, discounts: line.discountAllocations.map((allocation) => allocation.discountedAmount) },
    })) };
}
export async function getCart(id: string, buyerIp?: string) {
  const data = await storefrontQuery<{ cart: RawCart | null }>(CART_QUERY, { id }, { buyerIp });
  if (!data.cart) return null;
  assertCart(data.cart);
  return data.cart;
}
export async function createCart(variantId: string, quantity: number, country: string, buyerIp?: string) {
  const data = await storefrontQuery<{ cartCreate: CartPayload }>(CART_CREATE, { lines: [{ merchandiseId: variantId, quantity }], buyerIdentity: { countryCode: country } }, { buyerIp });
  return unpack(data.cartCreate);
}
export async function updateBuyerCountry(cartId: string, country: string, buyerIp?: string) {
  const data = await storefrontQuery<{ cartBuyerIdentityUpdate: CartPayload }>(CART_BUYER_IDENTITY_UPDATE, { cartId, buyerIdentity: { countryCode: country } }, { buyerIp });
  return unpack(data.cartBuyerIdentityUpdate);
}
export async function addCartLine(cartId: string, variantId: string, quantity: number, buyerIp?: string) {
  const data = await storefrontQuery<{ cartLinesAdd: CartPayload }>(CART_LINES_ADD, { cartId, lines: [{ merchandiseId: variantId, quantity }] }, { buyerIp });
  return unpack(data.cartLinesAdd);
}
export async function updateCartLine(cartId: string, lineId: string, quantity: number, buyerIp?: string) {
  const data = await storefrontQuery<{ cartLinesUpdate: CartPayload }>(CART_LINES_UPDATE, { cartId, lines: [{ id: lineId, quantity }] }, { buyerIp });
  return unpack(data.cartLinesUpdate);
}
export async function restoreCartLines(cartId: string, lines: { id: string; quantity: number }[], buyerIp?: string) {
  const data = await storefrontQuery<{ cartLinesUpdate: CartPayload }>(CART_LINES_UPDATE, { cartId, lines }, { buyerIp });
  return unpack(data.cartLinesUpdate);
}
export async function removeCartLine(cartId: string, lineId: string, buyerIp?: string) {
  const data = await storefrontQuery<{ cartLinesRemove: CartPayload }>(CART_LINES_REMOVE, { cartId, lineIds: [lineId] }, { buyerIp });
  return unpack(data.cartLinesRemove);
}
export function isInvalidCartError(error: unknown) {
  return error instanceof CartOperationError && ["INVALID_CART", "NOT_FOUND"].includes(error.code)
    || error instanceof ShopifyStorefrontError && error.kind === "http" && error.status === 404;
}
