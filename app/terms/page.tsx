import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { TERMS_SECTIONS } from "@/lib/data/policies";

export default function TermsPage() {
  return <PolicyLayout eyebrow="Customer care / Draft terms" title="Terms of service." intro="These terms outline the subjects that need to be settled before live shopping begins. They are a development draft for owner and legal review." sections={TERMS_SECTIONS} />;
}
