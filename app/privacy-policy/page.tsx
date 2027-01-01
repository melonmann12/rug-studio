import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { PRIVACY_SECTIONS } from "@/lib/data/policies";
import { MetaConsentSettings } from "@/components/analytics/MetaTracking";

export default function PrivacyPolicyPage() {
  return <PolicyLayout eyebrow="Customer care / Privacy" title="Privacy policy." intro="This policy explains how SOOSHII uses information for shopping, fulfillment, social inquiries, reviews, tracking, analytics, and customer support." sections={PRIVACY_SECTIONS}><MetaConsentSettings /></PolicyLayout>;
}

export const metadata = { alternates: { canonical: "/privacy-policy" } };
