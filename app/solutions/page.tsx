import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { FeatureGrid } from "@/components/feature-grid";
import { PageHero } from "@/components/page-hero";
import { solutions } from "@/lib/content";

export const metadata: Metadata = { title: "Solutions", description: "Explore the sectors and problem spaces NUVREN is interested in serving." };

export default function SolutionsPage() {
  return <><PageHero eyebrow="Solutions" title="Start with the world as it is." intro="Technology only creates value in context. These are the kinds of environments and challenges we are interested in learning from and contributing to." /><section className="container-shell py-20 md:py-28"><FeatureGrid items={solutions} columns={3} /><div className="mt-8 border-l border-silver/30 pl-5"><p className="text-sm leading-7 text-silver/60">These are areas of interest, not claims of existing deployments, sector credentials, or completed customer work. We approach each opportunity with the appropriate subject-matter partners and safeguards.</p></div></section><CtaBand title="Have a challenge in one of these spaces?" /></>;
}
