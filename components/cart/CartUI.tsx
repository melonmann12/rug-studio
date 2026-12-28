"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useShopifyCartStore } from "@/lib/store/useShopifyCartStore";
import { formatMoney as formatCommerceMoney } from "@/lib/commerce/presentation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CATALOG_PRODUCTS } from "@/lib/data/catalog";
import { beginHostedCheckout, getHostedCheckoutUrl } from "@/lib/commerce/checkout";
import { useCartStore, cartSubtotal, formatMoney, priceCents, MAX_QUANTITY, type CartLine } from "@/lib/store/useCartStore";

export function CartItem({ line }: { line: CartLine }) {
  const product = CATALOG_PRODUCTS.find((item) => item.id === line.productId);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeLine = useCartStore((state) => state.removeLine);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  if (!product) return null;
  return <div className="grid grid-cols-[88px_1fr] gap-4 py-5 border-b border-light-outline-variant min-w-0">
    <Link href={`/products/${product.handle}`} onClick={closeDrawer} className="bg-neutral-surface aspect-square p-2"><Image src={product.imageSrc} alt={product.imageAlt} width={160} height={160} className="w-full h-full object-contain" /></Link>
    <div className="min-w-0 flex flex-col justify-between gap-3"><div><Link href={`/products/${product.handle}`} onClick={closeDrawer} className="font-headline text-[14px] uppercase hover:text-light-secondary">{product.title}</Link><p className="font-body text-body-md text-light-on-surface-variant mt-1">Size: {line.size}</p><p className="font-body text-body-md mt-1 tabular-nums">{formatMoney(priceCents(product.price))} each</p></div><div className="flex items-center gap-3"><div className="flex items-center border border-light-outline-variant"><button type="button" onClick={() => line.quantity === 1 ? removeLine(line.id) : updateQuantity(line.id, line.quantity - 1)} aria-label={`Decrease ${product.title} quantity`} className="p-2"><Minus size={13} /></button><span className="min-w-6 text-center font-body text-body-md tabular-nums">{line.quantity}</span><button type="button" onClick={() => updateQuantity(line.id, line.quantity + 1)} disabled={line.quantity >= MAX_QUANTITY} aria-label={`Increase ${product.title} quantity`} className="p-2 disabled:opacity-30"><Plus size={13} /></button></div><button type="button" onClick={() => removeLine(line.id)} aria-label={`Remove ${product.title}`} className="text-light-on-surface-variant hover:text-soft-black p-1"><Trash2 size={16} /></button></div></div>
  </div>;
}

export function CartSummary() {
  const lines = useCartStore((state) => state.lines);
  return <div className="font-body text-body-md space-y-3"><div className="flex justify-between font-headline text-headline-md uppercase"><span>Subtotal</span><span>{formatMoney(cartSubtotal(lines))}</span></div><p className="text-light-on-surface-variant text-body-md">Shipping, taxes, and promotional codes will be calculated by Shopify at hosted checkout when connected.</p></div>;
}

export function CheckoutButton({ className = "" }: { className?: string }) {
  const [notice, setNotice] = useState("");
  function handleCheckout() {
    const result = beginHostedCheckout(getHostedCheckoutUrl());
    if (!result.ready) setNotice(result.message);
  }
  return <><button type="button" onClick={handleCheckout} className={`bg-electric-blue text-white px-5 py-3 font-body text-label-lg uppercase hover:bg-ink-black ${className}`}>Proceed to checkout</button>{notice && <p role="status" className="font-body text-body-md mt-2">{notice}</p>}</>;
}

export function LiveCartItem({ line }: { line: import("@/lib/commerce/shopify/cart").PublicCartLine }) {
  const update = useShopifyCartStore((state) => state.update);
  const remove = useShopifyCartStore((state) => state.remove);
  const pending = useShopifyCartStore((state) => state.pending);
  const close = useShopifyCartStore((state) => state.closeDrawer);
  return <div className="grid grid-cols-[88px_1fr] gap-4 py-5 border-b border-light-outline-variant min-w-0">
    {line.product.handle ? <Link href={`/products/${line.product.handle}`} onClick={close} className="bg-neutral-surface aspect-square p-2">{line.image ? <Image src={line.image.url} alt={line.image.alt || line.product.title} width={160} height={160} className="w-full h-full object-contain" /> : <span className="font-mono text-mono-sm">No image</span>}</Link> : <div className="bg-neutral-surface aspect-square p-2" />}
    <div className="min-w-0 flex flex-col justify-between gap-3"><div>{line.product.handle ? <Link href={`/products/${line.product.handle}`} onClick={close} className="font-headline text-[14px] uppercase hover:text-light-secondary">{line.product.title}</Link> : <span className="font-headline text-[14px] uppercase">{line.product.title}</span>}<p className="font-body text-body-md text-light-on-surface-variant mt-1">{line.variantTitle}</p><p className="font-body text-body-md mt-1 tabular-nums">{formatCommerceMoney(line.cost.each)} each</p>{!line.available && <p className="font-body text-body-md text-light-secondary">Unavailable — remove this item</p>}</div><div className="flex items-center gap-3"><div className="flex items-center border border-light-outline-variant"><button type="button" disabled={pending || line.quantity <= 0} onClick={() => line.quantity === 1 ? void remove(line.id) : void update(line.id, line.quantity - 1)} aria-label={`Decrease ${line.product.title} quantity`} className="p-2 disabled:opacity-30"><Minus size={13} /></button><span className="min-w-6 text-center font-body text-body-md tabular-nums">{line.quantity}</span><button type="button" disabled={pending || line.quantity >= MAX_QUANTITY || !line.available} onClick={() => void update(line.id, line.quantity + 1)} aria-label={`Increase ${line.product.title} quantity`} className="p-2 disabled:opacity-30"><Plus size={13} /></button></div><button type="button" disabled={pending} onClick={() => void remove(line.id)} aria-label={`Remove ${line.product.title}`} className="text-light-on-surface-variant hover:text-soft-black p-1 disabled:opacity-30"><Trash2 size={16} /></button></div></div>
  </div>;
}
export function LiveCartSummary() {
  const cart = useShopifyCartStore((state) => state.cart);
  if (!cart?.cost) return null;
  return <div className="font-body text-body-md space-y-3"><div className="flex justify-between font-headline text-headline-md uppercase"><span>Subtotal</span><span>{formatCommerceMoney(cart.cost.subtotal)}</span></div>{cart.discountCodes.filter((code) => code.applicable).map((code) => <p key={code.code}>Discount: {code.code}</p>)}<div className="flex justify-between font-body text-body-md"><span>Estimated total</span><span>{formatCommerceMoney(cart.cost.total)}</span></div><p className="text-light-on-surface-variant text-body-md">Shipping and final taxes are calculated at checkout.</p></div>;
}
export function LiveCheckoutButton({ className = "" }: { className?: string }) {
  const checkout = useShopifyCartStore((state) => state.checkout);
  const pending = useShopifyCartStore((state) => state.pending);
  const unavailable = useShopifyCartStore((state) => state.cart?.lines.some((line) => line.quantity <= 0 || !line.available) ?? false);
  return <button type="button" disabled={pending || unavailable} onClick={() => void checkout()} className={`bg-electric-blue text-white px-5 py-3 font-body text-label-lg uppercase hover:bg-ink-black disabled:opacity-60 ${className}`}>{pending ? "Please wait…" : "Proceed to checkout"}</button>;
}
