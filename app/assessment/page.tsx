import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { AssessmentForm } from "@/components/assessment-form";

export const metadata: Metadata = {
  title: "Business technology assessment",
  description: "A preliminary technology maturity assessment for your organization.",
};

export default function AssessmentPage() {
  return (
    <>
      <PageHero
        eyebrow="Business technology assessment"
        title="Understand where to focus next."
        intro="Complete a short, preliminary review of technology maturity. Your result is directional and is not a security diagnosis or guarantee."
      />
      <AssessmentForm />
    </>
  );
}
