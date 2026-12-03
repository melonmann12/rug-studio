"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
    <Link href={`/products/${product.handle}`} onClick={closeDrawer} className="bg-light-surface-container-low aspect-square p-2"><Image src={product.imageSrc} alt={product.imageAlt} width={160} height={160} className="w-full h-full object-contain" /></Link>
    <div className="min-w-0 flex flex-col justify-between gap-3"><div><Link href={`/products/${product.handle}`} onClick={closeDrawer} className="font-body text-title-md uppercase hover:text-light-secondary">{product.title}</Link><p className="font-body text-body-md text-light-on-surface-variant mt-1">Size: {line.size}</p><p className="font-mono text-mono-sm mt-1">{formatMoney(priceCents(product.price))} each</p></div><div className="flex items-center gap-3"><div className="flex items-center border border-light-outline-variant"><button type="button" onClick={() => line.quantity === 1 ? removeLine(line.id) : updateQuantity(line.id, line.quantity - 1)} aria-label={`Decrease ${product.title} quantity`} className="p-2"><Minus size={13} /></button><span className="min-w-6 text-center font-body text-body-md tabular-nums">{line.quantity}</span><button type="button" onClick={() => updateQuantity(line.id, line.quantity + 1)} disabled={line.quantity >= MAX_QUANTITY} aria-label={`Increase ${product.title} quantity`} className="p-2 disabled:opacity-30"><Plus size={13} /></button></div><button type="button" onClick={() => removeLine(line.id)} aria-label={`Remove ${product.title}`} className="text-light-on-surface-variant hover:text-soft-black p-1"><Trash2 size={16} /></button></div></div>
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
  return <><button type="button" onClick={handleCheckout} className={`bg-soft-black text-warm-cream px-5 py-3 font-body text-label-lg uppercase hover:bg-light-primary-container ${className}`}>Proceed to checkout</button>{notice && <p role="status" className="font-body text-body-md mt-2">{notice}</p>}</>;
}
