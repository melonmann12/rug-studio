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

export function PaymentLogos({ variant }: { variant: "footer" | "product" }) {
  const logos = LOGOS.filter((logo) => STORE_CONFIG.paymentMethods.enabled.includes(logo.id));
  if (!logos.length) return null;

  if (variant === "footer") return <div className="border-b border-white/20 pb-4">
    <ul className="mx-auto grid w-max max-w-full grid-cols-6 justify-items-center gap-[3px] min-[360px]:gap-1.5 lg:grid-cols-12" aria-label="Payment methods">
      {logos.map((logo) => <li key={logo.id} className="flex h-[30px] w-11 items-center justify-center overflow-hidden rounded-[3px] bg-white min-[360px]:h-8 min-[360px]:w-12">
        <Image src={logo.src} alt={logo.alt} width={48} height={32} className={`h-full object-contain ${logo.id === "shop-pay" ? "w-[92%]" : "w-full"}`} />
      </li>)}
    </ul>
  </div>;

  return <div>
    <ul className="grid w-full grid-cols-6 gap-1.5" aria-label="Payment methods">
      {logos.map((logo) => <li key={logo.id} className="flex aspect-[3/2] min-w-0 items-center justify-center overflow-hidden rounded-[3px] bg-white p-[2px]">
        <Image src={logo.src} alt={logo.alt} width={48} height={32} className={`max-h-8 max-w-12 object-contain ${logo.id === "shop-pay" ? "w-[78%]" : "w-full"}`} />
      </li>)}
    </ul>
  </div>;
}
