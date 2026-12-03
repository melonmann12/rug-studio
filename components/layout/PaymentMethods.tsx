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
  const preview = process.env.NODE_ENV === "development";
  const allowed = preview ? STORE_CONFIG.paymentMethods.preview : STORE_CONFIG.paymentMethods.enabled;
  const logos = LOGOS.filter((logo) => allowed.includes(logo.id));
  if (!logos.length) return null;
  const product = variant === "product";

  return <div className={product ? "rounded-[9px_4px_10px_5px] bg-light-surface-container-low px-3 py-3" : "py-gutter-lg border-b border-dark-outline-variant"}>
    <p className={`font-mono text-mono-sm uppercase mb-3 ${product ? "text-light-on-surface-variant" : "text-dark-on-surface-variant"}`}>
      {product ? "SECURE CHECKOUT WITH" : preview ? "Payment logo preview — methods not confirmed" : "Accepted payment methods"}
    </p>
    <ul className="flex flex-wrap items-center gap-1.5" aria-label={preview ? "Payment logo development preview" : "Accepted payment methods"}>
      {logos.map((logo) => <li key={logo.id} className={`bg-white rounded-[4px] ${product ? "w-10 h-7" : "w-12 h-8 border border-light-outline-variant/70"} flex items-center justify-center overflow-hidden`}>
        <Image src={logo.src} alt={logo.alt} width={48} height={32} className="w-full h-full object-contain" />
      </li>)}
    </ul>
    {product && preview && <p className="font-body text-label-sm text-light-on-surface-variant mt-2">Development preview. Payment methods and live checkout are not yet confirmed.</p>}
  </div>;
}
