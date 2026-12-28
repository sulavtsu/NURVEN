import type { Metadata } from "next";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Projects", description: "NUVREN's portfolio approach: prototypes and illustrative studies, clearly labeled." };

export default function ProjectsPage() {
  return <>
    <PageHero eyebrow="Projects" title="A portfolio should tell the truth." intro="We are building a body of work and will share it here as projects become ready to show. Until then, we would rather be precise about what is—and is not—available." />
    <section className="container-shell py-20 md:py-28">
      <article className="grid overflow-hidden border rule md:grid-cols-[1.1fr_.9fr]">
        <div className="grid-surface relative flex min-h-72 items-center justify-center overflow-hidden bg-[#101a28] p-10">
          <div aria-hidden="true" className="absolute h-56 w-56 rounded-full border border-silver/20"><div className="absolute inset-7 rounded-full border border-silver/20" /><div className="absolute inset-16 rotate-45 border border-silver/25" /></div>
          <div className="relative grid h-16 w-16 place-items-center rounded-full border border-silver/25 bg-obsidian/70"><FlaskConical size={21} strokeWidth={1.3} /></div>
          <span className="absolute bottom-5 left-5 eyebrow">Illustrative concept</span>
        </div>
        <div className="flex flex-col justify-center p-8 md:p-11">
          <p className="eyebrow">Concept study / not a product</p>
          <h2 className="mt-5 font-display text-2xl">Human-centered workflow exploration</h2>
          <p className="mt-4 text-sm leading-7 text-silver/60">An illustrative, non-client concept for considering how an AI-assisted workflow might present context, evidence, and human review. This is a direction for exploration—not a deployed system, completed engagement, or performance claim.</p>
          <span className="mt-7 inline-flex w-fit items-center gap-2 border border-silver/15 px-3 py-2 text-[10px] uppercase tracking-[.12em] text-silver/60"><span className="h-1.5 w-1.5 rounded-full bg-silver/60" /> Concept only <ArrowUpRight size={12} /></span>
        </div>
      </article>
      <p className="mt-8 text-xs leading-6 text-silver/45">No customer names, logos, endorsements, project outcomes, or case-study metrics are presented here. Future portfolio items will be published only with permission and verifiable context.</p>
    </section><CtaBand title="Interested in building something together?" />
  </>;
}
