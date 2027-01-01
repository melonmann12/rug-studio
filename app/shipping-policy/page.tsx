import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SHIPPING_SECTIONS } from "@/lib/data/policies";

export default function ShippingPolicyPage() {
  return <PolicyLayout eyebrow="Customer care / Shipping" title="Shipping policy." intro="Free shipping is available for eligible destinations. Each hand-tufted rug takes 7–14 calendar days to produce, followed by an estimated 7–10 days for shipping, excluding Sundays." sections={SHIPPING_SECTIONS} />;
}

export const metadata = { alternates: { canonical: "/shipping-policy" } };
