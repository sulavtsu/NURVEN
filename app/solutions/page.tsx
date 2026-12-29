import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { solutions } from "@/lib/content";

export const metadata: Metadata = { title: "Solutions", description: "Explore the sectors and problem spaces NUVREN is interested in serving." };

export default function SolutionsPage() {
  return <>
    <PageHero eyebrow="Solutions" title="Start with the world as it is." intro="Technology only creates value in context. These are the kinds of environments and challenges we are interested in learning from and contributing to." />
    <section className="container-shell py-20 md:py-28">
      <div className="grid border-l border-t rule md:grid-cols-2">
        {solutions.map((solution, index) => <article key={solution.title} className="min-h-64 border-b border-r rule p-7 md:p-10">
          <span className="eyebrow text-signal/55">0{index + 1}</span>
          <h2 className="mt-14 font-display text-[28px] tracking-[-.04em]">{solution.title}</h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-silver/60">{solution.description}</p>
        </article>)}
      </div>
      <p className="mt-8 max-w-3xl border-l border-signal/30 pl-5 text-sm leading-7 text-silver/55">These are areas of interest, not claims of existing deployments, sector credentials, or completed customer work. We approach each opportunity with the appropriate subject-matter partners and safeguards.</p>
    </section>
    <CtaBand title="Have a challenge in one of these spaces?" />
  </>;
}
