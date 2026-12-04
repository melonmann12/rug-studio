import Image from "next/image";
import { STORE_CONFIG } from "@/lib/config/store";

const LOGOS = [
  { id: "visa", src: "/payment-logos/cards/visa.svg", alt: "Visa" },
  { id: "mastercard", src: "/payment-logos/cards/mastercard.svg", alt: "Mastercard" },
  { id: "american-express", src: "/payment-logos/cards/american-express.svg", alt: "American Express" },
  { id: "discover", src: "/payment-logos/cards/discover.svg", alt: "Discover" },
  { id: "diners", src: "/payment-logos/cards/diners.svg", alt: "Diners Club" },
  { id: "elo", src: "/payment-logos/cards/elo.svg", alt: "Elo" },
  { id: "jcb", src: "/payment-logos/cards/jcb.svg", alt: "JCB" },
  { id: "unionpay", src: "/payment-logos/cards/unionpay.svg", alt: "UnionPay" },
  { id: "apple-pay", src: "/payment-logos/wallets/apple-pay.svg", alt: "Apple Pay" },
  { id: "google-pay", src: "/payment-logos/wallets/google-pay.svg", alt: "Google Pay" },
  { id: "shop-pay", src: "/payment-logos/wallets/shop-pay.svg", alt: "Shop Pay" },
  { id: "paypal", src: "/payment-logos/apm/paypal.svg", alt: "PayPal" },
] as const;

export function PaymentMethods({ variant = "footer" }: { variant?: "footer" | "product" }) {
  const logos = LOGOS.filter((logo) => STORE_CONFIG.paymentMethods.enabled.includes(logo.id));
  if (!logos.length) return null;
  const product = variant === "product";

  return <div className={product ? "pt-1" : "pb-4 border-b border-dark-outline-variant"}>
    <p className={`font-mono text-mono-sm uppercase mb-2 ${product ? "text-light-on-surface-variant" : "text-dark-on-surface-variant"}`}>
      {product ? "SECURE CHECKOUT WITH" : "Accepted payment methods"}
    </p>
    <ul className={`grid w-full grid-cols-6 justify-items-center gap-1.5 ${product ? "" : "lg:grid-cols-12 lg:max-w-[720px]"}`} aria-label="Accepted payment methods">
      {logos.map((logo) => <li key={logo.id} className="aspect-[3/2] w-full max-w-12 overflow-hidden rounded-[4px] bg-white">
        <Image src={logo.src} alt={logo.alt} width={48} height={32} className="w-full h-full object-contain" />
      </li>)}
    </ul>
  </div>;
}
