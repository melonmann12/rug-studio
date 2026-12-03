import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { RETURNS_SECTIONS } from "@/lib/data/policies";

export default function ReturnsPage() {
  return <PolicyLayout eyebrow="Customer care / Draft policy" title="Returns & refunds." intro="A clear process for changes, damage, and refunds is being finalized. Read this draft for the topics the live policy will cover, then check back before placing an order." sections={RETURNS_SECTIONS} />;
}
