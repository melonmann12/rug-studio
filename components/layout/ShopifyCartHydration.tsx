"use client";
import { useEffect } from "react";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
export function ShopifyCartHydration() {
  const refresh = useShopifyCartStore((state) => state.refresh);
  useEffect(() => { void refresh(); }, [refresh]);
  return null;
}
