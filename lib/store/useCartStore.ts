"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";

export type CartLine = { id: string; productId: string; variantId: string; size: string; quantity: number };
type ShopState = {
  lines: CartLine[];
  drawerOpen: boolean;
  addProduct: (productId: string, size?: string, quantity?: number) => boolean;
  removeLine: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

export const MAX_QUANTITY = 10;
export const priceCents = (price: string) => Math.round(Number(price.replace(/[^\d.]/g, "")) * 100);
export const formatMoney = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
export const cartCount = (lines: CartLine[]) => lines.reduce((total, line) => total + line.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((total, line) => {
  const product = CATALOG_PRODUCTS.find((item) => item.id === line.productId);
  return total + (product ? priceCents(product.price) * line.quantity : 0);
}, 0);
function restoreLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const restored = new Map<string, CartLine>();
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const line = item as Partial<CartLine>;
    const product = CATALOG_PRODUCTS.find((entry) => entry.id === line.productId);
    if (!product?.available || !["Small", "Medium", "Large"].includes(line.size ?? "") || !Number.isInteger(line.quantity) || (line.quantity ?? 0) < 1) continue;
    const id = `${product.id}:${line.size!.toLowerCase()}`;
    const existing = restored.get(id);
    restored.set(id, { id, productId: product.id, variantId: id, size: line.size!, quantity: Math.min(MAX_QUANTITY, (existing?.quantity ?? 0) + line.quantity!) });
  }
  return [...restored.values()];
}
export const useCartStore = create<ShopState>()(persist((set, get) => ({
  lines: [], drawerOpen: false,
  addProduct: (productId, size, quantity = 1) => {
    const product = CATALOG_PRODUCTS.find((item) => item.id === productId);
    if (!product?.available || !Number.isInteger(quantity) || quantity < 1) return false;
    const selectedSize = size || product.size;
    if (!["Small", "Medium", "Large"].includes(selectedSize)) return false;
    const variantId = `${product.id}:${selectedSize.toLowerCase()}`;
    const existing = get().lines.find((line) => line.variantId === variantId);
    if (existing && existing.quantity + quantity > MAX_QUANTITY) return false;
    if (!existing && quantity > MAX_QUANTITY) return false;
    set((state) => ({ lines: existing
      ? state.lines.map((line) => line.id === variantId ? { ...line, quantity: line.quantity + quantity } : line)
      : [...state.lines, { id: variantId, productId, variantId, size: selectedSize, quantity }], drawerOpen: true }));
    return true;
  },
  removeLine: (id) => set((state) => ({ lines: state.lines.filter((line) => line.id !== id) })),
  updateQuantity: (id, quantity) => set((state) => ({ lines: state.lines.map((line) => line.id === id ? { ...line, quantity: Math.max(1, Math.min(MAX_QUANTITY, Math.trunc(quantity) || 1)) } : line) })),
  clearCart: () => set({ lines: [] }),
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
}), {
  name: "rug-studio-shop",
  version: 3,
  storage: createJSONStorage(() => localStorage),
  skipHydration: true,
  migrate: (persisted) => {
    const previous = persisted as { lines?: unknown } | null;
    return { lines: restoreLines(previous?.lines) };
  },
  merge: (persisted, current) => ({ ...current, lines: restoreLines((persisted as { lines?: unknown } | null)?.lines) }),
  partialize: (state) => ({ lines: state.lines }),
}));
