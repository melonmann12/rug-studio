import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SHIPPING_SECTIONS } from "@/lib/data/policies";

export default function ShippingPolicyPage() {
  return <PolicyLayout eyebrow="Customer care / Draft policy" title="Shipping policy." intro="How a rug reaches you matters. These shipping details are being prepared for the live store; destination, rate, and timing information still needs approval." sections={SHIPPING_SECTIONS} />;
}
