import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { FeatureGrid } from "@/components/feature-grid";
import { PageHero } from "@/components/page-hero";
import { services } from "@/lib/content";

export const metadata: Metadata = { title: "Services", description: "Software engineering, applied AI, digital strategy, and prototyping from NUVREN." };

export default function ServicesPage() {
  return <><PageHero eyebrow="Services" title="From a complex question to a considered next step." intro="A practical set of capabilities across engineering, intelligence, design, and strategy. We shape each engagement around its context—not a one-size-fits-all package." /><section className="container-shell py-20 md:py-28"><FeatureGrid items={services} columns={3} /><p className="mt-7 max-w-3xl text-xs leading-6 text-silver/45">Service availability depends on scope, timing, and fit. We do not represent these capabilities as a record of past client engagements.</p></section><CtaBand title="Let’s find the right shape for the work." label="Enquire about a service" /></>;
}
