import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { RETURNS_SECTIONS } from "@/lib/data/policies";

export default function ReturnsPage() {
  return <PolicyLayout eyebrow="Customer care / Returns" title="Returns & refunds." intro="Request cancellation within 48 hours of payment for a full refund. Contact us before sending a rug back; we review return requests and genuine quality concerns individually." sections={RETURNS_SECTIONS} />;
}

export const metadata = { alternates: { canonical: "/returns" } };
