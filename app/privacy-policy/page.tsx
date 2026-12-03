import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { PRIVACY_SECTIONS } from "@/lib/data/policies";

export default function PrivacyPolicyPage() {
  return <PolicyLayout eyebrow="Customer care / Draft policy" title="Privacy policy." intro="We want the way this storefront handles information to be clear. This draft explains what the current frontend does and what still needs to be documented before launch." sections={PRIVACY_SECTIONS} />;
}
