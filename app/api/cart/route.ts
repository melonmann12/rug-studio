import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { isShopifyMode } from "@/lib/commerce/mode";
import { ShopifyStorefrontError } from "@/lib/commerce/shopify/client";
import { addCartLine, CartOperationError, createCart, getCart, isInvalidCartError, publicCart, removeCartLine, restoreCartLines, updateBuyerCountry, updateCartLine } from "@/lib/commerce/shopify/cart";
import { availableCountries, resolveCountry } from "@/lib/commerce/shopify/market";

const COOKIE = "sooshii_shopify_cart";
const EMPTY = { totalQuantity: 0, lines: [], cost: null, discountCodes: [], warnings: [] };
type Command = { action: "add"; variantId: string; quantity: number } | { action: "update"; lineId: string; quantity: number } | { action: "remove"; lineId: string } | { action: "checkout" };
const pending = new Map<string, Promise<unknown>>();
function validCartId(id: string) { return /^gid:\/\/shopify\/Cart\/[^?]+\?key=[^&]+/.test(id); }
function locked<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prior = pending.get(key) ?? Promise.resolve();
  const run = prior.catch(() => undefined).then(task);
  pending.set(key, run);
  void run.finally(() => { if (pending.get(key) === run) pending.delete(key); }).catch(() => undefined);
  return run;
}
function buyerIp(request: NextRequest) {
  if (!process.env.VERCEL) return undefined;
  const candidate = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return candidate && isIP(candidate) ? candidate : undefined;
}
function response(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}
function saveId(result: NextResponse, id: string | null) {
  if (id) result.cookies.set(COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  else result.cookies.delete(COOKIE);
  return result;
}
async function cartInCountry(id: string, country: string, ip?: string) {
  const cart = await getCart(id, ip);
  if (!cart) return { cart, warnings: [] as string[] };
  const changed = cart.buyerIdentity.countryCode !== country;
  const updated = changed ? await updateBuyerCountry(id, country, ip) : { cart, warnings: [] as string[] };
  if (updated.cart.buyerIdentity.countryCode !== country) throw new CartOperationError("This destination is unavailable for your bag.", "COUNTRY_UNAVAILABLE");
  const before = new Map(cart.lines.nodes.map((line) => [line.id, line.quantity]));
  const needsRecovery = updated.cart.lines.nodes.filter((line) => line.merchandise && line.quantity < (before.get(line.id) || 1));
  if (!needsRecovery.length) return updated;
  const lines = needsRecovery.map((line) => ({ id: line.id, quantity: before.get(line.id) || 1 }));
  const recovered = await restoreCartLines(id, lines, ip);
  const restored = lines.every((wanted) => recovered.cart.lines.nodes.find((line) => line.id === wanted.id)?.quantity === wanted.quantity);
  return { cart: recovered.cart, warnings: restored ? recovered.warnings : [...updated.warnings, ...recovered.warnings] };
}
function fail(error: unknown) {
  if (error instanceof CartOperationError) return response({ error: error.message, code: error.code }, 422);
  if (error instanceof ShopifyStorefrontError) return response({ error: "Shopify is unavailable. Please try again." }, 503);
  return response({ error: "Your bag could not be updated. Please try again." }, 500);
}
function validCommand(value: unknown): value is Command {
  if (!value || typeof value !== "object") return false;
  const input = value as Record<string, unknown>;
  if (input.action === "checkout") return true;
  if (input.action === "add") return typeof input.variantId === "string" && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(input.variantId) && Number.isInteger(input.quantity) && (input.quantity as number) >= 1 && (input.quantity as number) <= 10;
  if (input.action === "update") return typeof input.lineId === "string" && input.lineId.startsWith("gid://shopify/CartLine/") && Number.isInteger(input.quantity) && (input.quantity as number) >= 1 && (input.quantity as number) <= 10;
  if (input.action === "remove") return typeof input.lineId === "string" && input.lineId.startsWith("gid://shopify/CartLine/");
  return false;
}
function allowedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === request.nextUrl.host && new URL(origin).protocol === request.nextUrl.protocol; } catch { return false; }
}
export async function GET(request: NextRequest) {
  if (!isShopifyMode) return response({ error: "Live cart is disabled." }, 404);
  let countries;
  try { countries = await availableCountries(); } catch (error) { return fail(error); }
  const country = resolveCountry(undefined, countries);
  const id = request.cookies.get(COOKIE)?.value;
  if (!id) return response({ cart: { ...EMPTY, countryCode: country }, countries });
  if (!validCartId(id)) return saveId(response({ cart: { ...EMPTY, countryCode: country }, countries }), null);
  try {
    const result = await locked(id, () => cartInCountry(id, country, buyerIp(request)));
    if (!result.cart) return saveId(response({ cart: { ...EMPTY, countryCode: country }, countries }), null);
    return response({ cart: publicCart(result.cart, result.warnings), countries });
  } catch (error) {
    if (isInvalidCartError(error)) return saveId(response({ cart: { ...EMPTY, countryCode: country }, countries }), null);
    return fail(error);
  }
}
export async function POST(request: NextRequest) {
  if (!isShopifyMode) return response({ error: "Live cart is disabled." }, 404);
  if (!allowedOrigin(request) || !request.headers.get("content-type")?.startsWith("application/json")) return response({ error: "Invalid request." }, 403);
  let command: unknown;
  try { command = await request.json(); } catch { return response({ error: "Invalid request." }, 400); }
  if (!validCommand(command)) return response({ error: "Invalid bag action." }, 400);
  const input = command;
  let countries;
  try { countries = await availableCountries(); } catch (error) { return fail(error); }
  const country = resolveCountry(undefined, countries);
  // Serializes mutations for this cart within a server instance. The browser also serializes across tabs.
  const cookieId = request.cookies.get(COOKIE)?.value;
  const id = cookieId && validCartId(cookieId) ? cookieId : null;
  return locked(id ?? "new-cart", async () => {
    try {
      const ip = buyerIp(request);
      const result = id ? await cartInCountry(id, country, ip) : null;
      const existing = result?.cart;
      if (input.action === "checkout") {
        if (!existing || !existing.totalQuantity) return response({ error: "Your bag is empty." }, 422);
        if (existing.lines.nodes.some((line) => line.quantity <= 0 || !line.merchandise?.availableForSale)) return response({ error: "Remove unavailable items before checkout." }, 422);
        const url = new URL(existing.checkoutUrl);
        if (url.protocol !== "https:") throw new CartOperationError("Checkout is unavailable.");
        return response({ checkoutUrl: url.toString() });
      }
      if (input.action !== "add" && !existing) return saveId(response({ cart: EMPTY, error: "Your bag expired. Please add your item again." }, 410), null);
      let updated;
      if (input.action === "add") updated = existing ? await addCartLine(existing.id, input.variantId, input.quantity, ip) : await createCart(input.variantId, input.quantity, country, ip);
      else if (input.action === "update") updated = await updateCartLine(existing!.id, input.lineId, input.quantity, ip);
      else updated = await removeCartLine(existing!.id, input.lineId, ip);
      if (input.action === "add") {
        const before = existing?.lines.nodes.find((line) => line.merchandise?.id === input.variantId)?.quantity ?? 0;
        const addedLine = updated.cart.lines.nodes.find((line) => line.merchandise?.id === input.variantId);
        const after = addedLine?.quantity ?? 0;
        if (after <= before || !addedLine?.merchandise?.availableForSale) return saveId(response({ cart: publicCart(updated.cart, updated.warnings), error: updated.warnings.join(" ") || "This variant is unavailable." }, 422), updated.cart.id);
      }
      return saveId(response({ cart: publicCart(updated.cart, updated.warnings) }), updated.cart.id);
    } catch (error) {
      if (isInvalidCartError(error)) return saveId(response({ cart: EMPTY, error: "Your bag expired. Please add your item again." }, 410), null);
      return fail(error);
    }
  });
}
