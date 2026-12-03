"use client";
import { useEffect } from "react";
import { useCartStore } from "@/lib/store/useCartStore";
export function ShopHydration() {
  useEffect(() => { void useCartStore.persist.rehydrate(); }, []);
  return null;
}
