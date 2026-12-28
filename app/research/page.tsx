import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { FeatureGrid } from "@/components/feature-grid";
import { PageHero } from "@/components/page-hero";
import { Feature } from "@/components/feature-grid";

export const metadata: Metadata = { title: "Research & Innovation", description: "NUVREN's exploratory interests in responsible AI, human-centered automation, and emerging systems." };

const themes: Feature[] = [
  { title: "Responsible applied AI", description: "How can teams evaluate AI systems for usefulness, reliability, and appropriate human oversight?", icon: "brain" },
  { title: "Human-centered automation", description: "Where does automation reduce friction—and where should human judgment remain central?", icon: "workflow" },
  { title: "Connected, resilient systems", description: "How might well-designed integrations make services more coherent without adding unnecessary complexity?", icon: "network" },
];

export default function ResearchPage() {
  return <><PageHero eyebrow="Research & innovation" title="Explore carefully. Learn in the open." intro="We are cultivating a research mindset alongside our engineering practice. Our current interests are questions to investigate—not claims of published research, patents, or validated breakthroughs." /><section className="container-shell py-20 md:py-28"><FeatureGrid items={themes} columns={3} /><div className="mt-12 grid gap-7 border-t rule pt-8 md:grid-cols-3"><div><p className="eyebrow">01 / Frame</p><p className="mt-3 text-sm leading-6 text-silver/60">Understand the people, constraints, and evidence behind a question.</p></div><div><p className="eyebrow">02 / Test</p><p className="mt-3 text-sm leading-6 text-silver/60">Use small, explicit experiments to learn what holds up.</p></div><div><p className="eyebrow">03 / Share</p><p className="mt-3 text-sm leading-6 text-silver/60">Communicate limitations, uncertainty, and useful findings clearly.</p></div></div></section><CtaBand title="Have a question worth exploring?" label="Start a conversation" /></>;
}
