"use client";
import { create } from "zustand";
import type { PublicCart } from "@/lib/commerce/shopify/cart";
import { trackMeta, variantContentId } from "@/lib/analytics/meta";
import { syncSavedShopifyConsent } from "@/lib/analytics/shopify-privacy";
import { ga4CartData, ga4CartItem, trackGA4 } from "@/lib/analytics/ga4";

type CartState = {
  cart: PublicCart | null; drawerOpen: boolean; loading: boolean; pending: boolean; error: string | null;
  refresh: () => Promise<void>; add: (variantId: string) => Promise<boolean>;
  update: (lineId: string, quantity: number) => Promise<boolean>; remove: (lineId: string) => Promise<boolean>;
  checkout: () => Promise<void>; openDrawer: () => void; closeDrawer: () => void; clearError: () => void;
};
let queue: Promise<unknown> = Promise.resolve();
const active = new Set<string>();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const run = async () => {
    if (typeof navigator !== "undefined" && navigator.locks) return navigator.locks.request("sooshii-shopify-cart", job);
    return job();
  };
  const next = queue.catch(() => undefined).then(run);
  queue = next;
  return next;
}
async function requestCart(method: "GET" | "POST", body?: object) {
  const response = await fetch("/api/cart", { method, credentials: "same-origin", cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json() as { cart?: PublicCart; checkoutUrl?: string; error?: string };
  if (!response.ok) throw new Error(data.error || "Your bag could not be updated.");
  return data;
}
export const useShopifyCartStore = create<CartState>((set, get) => ({
  cart: null, drawerOpen: false, loading: true, pending: false, error: null,
  openDrawer: () => set({ drawerOpen: true }), closeDrawer: () => set({ drawerOpen: false }), clearError: () => set({ error: null }),
  refresh: async () => serial(async () => {
    set({ loading: true });
    try { const data = await requestCart("GET"); set({ cart: data.cart ?? null, error: data.cart?.warnings.join(" ") || null }); }
    catch (error) { set({ error: error instanceof Error ? error.message : "Your bag could not be loaded." }); }
    finally { set({ loading: false }); }
  }),
  add: async (variantId) => mutate(`add:${variantId}`, { action: "add", variantId, quantity: 1 }, set, true),
  update: async (lineId, quantity) => mutate(`update:${lineId}`, { action: "update", lineId, quantity }, set),
  remove: async (lineId) => mutate(`remove:${lineId}`, { action: "remove", lineId }, set),
  checkout: async () => {
    if (get().pending) return;
    const currentCart = get().cart;
    const cartData = currentCart && ga4CartData(currentCart);
    if (cartData) trackGA4("begin_checkout", cartData);
    set({ pending: true, error: null });
    try {
      const data = await serial(() => requestCart("POST", { action: "checkout" }));
      if (!data.checkoutUrl) throw new Error("Checkout is unavailable.");
      void syncSavedShopifyConsent().catch(() => undefined);
      window.location.assign(data.checkoutUrl);
    } catch (error) { set({ error: error instanceof Error ? error.message : "Checkout is unavailable." }); }
    finally { set({ pending: false }); }
  },
}));
async function mutate(key: string, input: object, set: (state: Partial<CartState>) => void, open = false): Promise<boolean> {
  if (active.has(key)) return false;
  active.add(key);
  set({ pending: true, error: null });
  try {
    const previousCart = useShopifyCartStore.getState().cart;
    const data = await serial(() => requestCart("POST", input));
    if (!data.cart) throw new Error("Shopify did not return your bag.");
    if (input && "variantId" in input && typeof input.variantId === "string") {
      const line = data.cart.lines.find((item) => item.variantId === input.variantId);
      const id = variantContentId(input.variantId);
      const value = Number(line?.cost.each.amount);
      if (line && id && Number.isFinite(value)) trackMeta("AddToCart", {
        content_ids: [id], content_type: "product", content_name: line.product.title,
        contents: [{ id, quantity: 1, item_price: value }], value, currency: line.cost.each.currencyCode,
      });
      const item = line && ga4CartItem(line, 1);
      if (item) trackGA4("add_to_cart", { currency: line.cost.each.currencyCode, value: item.price, items: [item] });
    }
    if (input && "lineId" in input && typeof input.lineId === "string") {
      const before = previousCart?.lines.find((line) => line.id === input.lineId);
      const after = data.cart.lines.find((line) => line.id === input.lineId);
      const removed = (before?.quantity ?? 0) - (after?.quantity ?? 0);
      const item = before && ga4CartItem(before, removed);
      if (item && removed > 0) trackGA4("remove_from_cart", { currency: before.cost.each.currencyCode, value: item.price * removed, items: [item] });
    }
    set({ cart: data.cart, drawerOpen: open || useShopifyCartStore.getState().drawerOpen, error: data.cart.warnings.join(" ") || null });
    return true;
  } catch (error) {
    set({ error: error instanceof Error ? error.message : "Your bag could not be updated.", drawerOpen: open || useShopifyCartStore.getState().drawerOpen });
    // A failed mutation may have changed the remote cart; refresh before accepting another action.
    try { const data = await serial(() => requestCart("GET")); set({ cart: data.cart ?? null }); } catch { /* preserve the visible cart and error */ }
    return false;
  } finally { active.delete(key); set({ pending: active.size > 0 }); }
}
