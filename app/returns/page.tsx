import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { RETURNS_SECTIONS } from "@/lib/data/policies";

export default function ReturnsPage() {
  return <PolicyLayout eyebrow="Customer care / Returns" title="Returns & refunds." intro="Request cancellation within 48 hours of payment for a full refund. We accept return requests after delivery and review quality and order concerns individually." sections={RETURNS_SECTIONS} />;
}

export const metadata = { alternates: { canonical: "/returns" } };
