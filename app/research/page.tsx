import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { Feature } from "@/components/feature-grid";

export const metadata: Metadata = { title: "Research & Innovation", description: "NUVREN's exploratory interests in responsible AI, human-centered automation, and emerging systems." };

const themes: Feature[] = [
  { title: "Responsible applied AI", description: "How can teams evaluate AI systems for usefulness, reliability, and appropriate human oversight?", icon: "brain" },
  { title: "Human-centered automation", description: "Where does automation reduce friction—and where should human judgment remain central?", icon: "workflow" },
  { title: "Connected, resilient systems", description: "How might well-designed integrations make services more coherent without adding unnecessary complexity?", icon: "network" },
];

export default function ResearchPage() {
  return <>
    <PageHero eyebrow="Research & innovation" title="Explore carefully. Learn in the open." intro="We are cultivating a research mindset alongside our engineering practice. Our current interests are questions to investigate—not claims of published research, patents, or validated breakthroughs." />
    <section className="container-shell py-20 md:py-28">
      <div className="grid border-t rule md:grid-cols-3">
        {themes.map((theme, index) => <article key={theme.title} className="border-b border-silver/[0.12] py-9 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
          <span className="eyebrow text-signal/55">0{index + 1}</span>
          <h2 className="mt-12 font-display text-[26px] leading-[1.12] tracking-[-.035em]">{theme.title}</h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-silver/60">{theme.description}</p>
        </article>)}
      </div>
      <div className="mt-16 grid gap-px border border-silver/[0.12] md:grid-cols-3">
        {[["Frame","Understand the people, constraints, and evidence behind a question."],["Test","Use small, explicit experiments to learn what holds up."],["Share","Communicate limitations, uncertainty, and useful findings clearly."]].map(([title, text], index) => <div key={title} className="bg-obsidian p-7 md:p-8"><p className="eyebrow"><span className="mr-3 text-signal/60">0{index + 1}</span> / {title}</p><p className="mt-5 text-sm leading-6 text-silver/60">{text}</p></div>)}
      </div>
    </section>
    <CtaBand title="Have a question worth exploring?" label="Start a conversation" />
  </>;
}
