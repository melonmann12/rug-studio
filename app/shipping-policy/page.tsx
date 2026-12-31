import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SHIPPING_SECTIONS } from "@/lib/data/policies";

export default function ShippingPolicyPage() {
  return <PolicyLayout eyebrow="Customer care / Shipping" title="Shipping policy." intro="Our rugs are made in Vietnam. Production takes 7–14 calendar days, followed by an estimated 7–10 days for shipping, excluding Sundays. Review your destination and shipping rate at checkout." sections={SHIPPING_SECTIONS} />;
}

export const metadata = { alternates: { canonical: "/shipping-policy" } };
