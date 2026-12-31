import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { TERMS_SECTIONS } from "@/lib/data/policies";

export default function TermsPage() {
  return <PolicyLayout eyebrow="Customer care / Terms" title="Terms of service." intro="These terms explain shopping with SOOSHII, from handmade production to checkout and customer care." sections={TERMS_SECTIONS} />;
}

export const metadata = { alternates: { canonical: "/terms" } };
