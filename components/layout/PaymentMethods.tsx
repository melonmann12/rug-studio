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
  const logos = LOGOS.filter((logo) => STORE_CONFIG.paymentMethods.enabled.includes(logo.id) && (logo.id !== "shop-pay" || STORE_CONFIG.paymentMethods.shopPayInstallmentsConfirmed));
  if (!logos.length) return null;
  const product = variant === "product";

  return <div className={product ? "pt-1" : "border-b border-white/20 pb-6"}>
    <p className={`uppercase mb-2 ${product ? "font-body text-[11px] font-medium tracking-normal text-light-on-surface-variant" : "text-center font-body text-[11px] font-medium tracking-normal text-dark-on-surface-variant"}`}>
      {STORE_CONFIG.commerce.shopifyConnected ? (product ? "SECURE CHECKOUT WITH" : "Accepted payment methods") : "Payment methods preview"}
    </p>
    <ul className={`grid w-full grid-cols-6 justify-items-center ${product ? "gap-1" : "mx-auto max-w-[720px] gap-1.5 lg:grid-cols-12 lg:gap-2"}`} aria-label={STORE_CONFIG.commerce.shopifyConnected ? "Accepted payment methods" : "Payment methods preview"}>
      {logos.map((logo) => <li key={logo.id} className={`aspect-[3/2] w-full overflow-hidden bg-white ${product ? "max-w-10" : "max-w-12"}`}>
        <Image src={logo.src} alt={logo.alt} width={product ? 40 : 48} height={product ? 27 : 32} className="w-full h-full object-contain" />
      </li>)}
    </ul>
  </div>;
}
