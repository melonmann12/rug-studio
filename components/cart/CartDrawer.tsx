"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import { isShopifyMode } from "@/lib/commerce/mode";
import { useCartStore, cartCount } from "@/lib/store/useCartStore";
import { CartItem, CartSummary, CheckoutButton, LiveCartItem, LiveCartSummary, LiveCheckoutButton } from "@/components/cart/CartUI";
export function CartDrawer() {
  const open = useCartStore((state) => state.drawerOpen);
  const close = useCartStore((state) => state.closeDrawer);
  const lines = useCartStore((state) => state.lines);
  const liveOpen = useShopifyCartStore((state) => state.drawerOpen);
  const liveClose = useShopifyCartStore((state) => state.closeDrawer);
  const liveCart = useShopifyCartStore((state) => state.cart);
  const liveLoading = useShopifyCartStore((state) => state.loading);
  const liveError = useShopifyCartStore((state) => state.error);
  const liveRefresh = useShopifyCartStore((state) => state.refresh);
  const shownOpen = isShopifyMode ? liveOpen : open;
  const shownClose = isShopifyMode ? liveClose : close;
  const shownCount = isShopifyMode ? liveCart?.totalQuantity ?? 0 : cartCount(lines);
  const hasLines = isShopifyMode ? Boolean(liveCart?.lines.length) : Boolean(lines.length);
  const dialog = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!shownOpen) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") shownClose();
      if (event.key === "Tab" && dialog.current) {
        const focusable = [...dialog.current.querySelectorAll<HTMLElement>('a,button,input,[tabindex]:not([tabindex="-1"])')].filter((item) => !item.hasAttribute("disabled"));
        if (!focusable.length) return;
        if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKey); previousFocus.current?.focus(); };
  }, [shownOpen, shownClose]);
  return <div className={`fixed inset-0 z-50 transition-visibility duration-200 ${shownOpen ? "visible" : "invisible delay-200"}`} aria-hidden={!shownOpen}><button type="button" tabIndex={shownOpen ? 0 : -1} aria-label="Close shopping bag" onClick={shownClose} className={`absolute inset-0 bg-soft-black/40 transition-opacity duration-200 ${shownOpen ? "opacity-100" : "opacity-0"}`} /><aside ref={dialog} role="dialog" aria-modal="true" aria-label="Your bag" className={`absolute right-0 top-0 h-full w-full max-w-[420px] bg-white flex flex-col transition-transform duration-200 motion-reduce:transition-none ${shownOpen ? "translate-x-0" : "translate-x-full"}`}><div className="flex justify-between items-center p-5 border-b border-light-outline-variant"><h2 className="font-headline text-headline-lg uppercase">Your bag ({shownCount})</h2><button type="button" aria-label="Close bag" onClick={shownClose} className="p-2"><X size={20} /></button></div>{liveError && <div role="alert" className="mx-5 mt-4 font-body text-body-md text-light-secondary">{liveError} {isShopifyMode && <button type="button" onClick={() => void liveRefresh()} className="underline">Retry</button>}</div>}{isShopifyMode && liveLoading ? <div role="status" className="flex-1 p-8 font-body text-body-md">Loading your bag…</div> : hasLines ? <><div className="flex-1 overflow-y-auto px-5">{isShopifyMode ? liveCart?.lines.map((line) => <LiveCartItem key={line.id} line={line} />) : lines.map((line) => <CartItem key={line.id} line={line} />)}</div><div className="p-5 border-t border-light-outline-variant bg-white">{isShopifyMode ? <><LiveCartSummary /><LiveCheckoutButton className="w-full mt-5" /></> : <><CartSummary /><CheckoutButton className="w-full mt-5" /></>}</div></> : <div className="flex-1 flex flex-col items-center justify-center p-8 text-center"><p className="font-headline text-headline-lg uppercase">Nothing in your bag yet.</p><p className="font-body text-body-md mt-3">Good floors are waiting.</p><Link href="/products" onClick={shownClose} className="bg-acid-lime text-ink-black border border-ink-black px-5 py-3 font-body text-label-lg uppercase mt-6">Continue shopping</Link></div>}</aside></div>;
}
