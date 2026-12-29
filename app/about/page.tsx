import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { values } from "@/lib/content";

export const metadata: Metadata = { title: "About NUVREN", description: "Learn about NUVREN's perspective, principles, and Nepal-founded beginnings." };

export default function AboutPage() {
  return <>
    <PageHero eyebrow="About NUVREN" title="A thoughtful start. A horizon without borders." intro="NUVREN is a Nepal-founded technology company with a long view: make useful things, build enduring capability, and explore how intelligence can help people and organizations move forward." />
    <section className="container-shell py-20 md:py-32">
      <div className="grid gap-10 md:grid-cols-[260px_1fr] md:gap-16">
        <p className="eyebrow">Our perspective</p>
        <div>
          <h2 className="section-title !text-[48px] md:!text-[68px]">Technology is a means, not the mission.</h2>
          <p className="mt-8 max-w-3xl text-base leading-8 text-silver/65">The best technology meets people where they are and helps them get somewhere better. We bring engineering discipline and curiosity to that work—without confusing ambition for achievement. NUVREN is an early-stage company, building its practice and portfolio with care.</p>
        </div>
      </div>
    </section>
    <section className="border-y rule bg-[#0d141e] py-20 md:py-28">
      <div className="container-shell">
        <SectionHeading eyebrow="What guides us" title="Principles for work that lasts." />
        <div className="mt-14 grid border-t rule md:grid-cols-3">
          {values.map((value, i) => <article key={value.title} className="border-b border-silver/[0.12] py-8 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
            <span className="eyebrow text-signal/60">0{i + 1}</span><h3 className="mt-10 font-display text-2xl tracking-tight">{value.title}</h3><p className="mt-5 max-w-sm text-sm leading-7 text-silver/60">{value.text}</p>
          </article>)}
        </div>
      </div>
    </section>
    <section className="container-shell py-20 md:py-32">
      <div className="grid gap-10 md:grid-cols-[260px_1fr] md:gap-16">
        <p className="eyebrow">Our beginnings</p>
        <div className="grid gap-8 border-t rule pt-8 md:grid-cols-[1fr_1fr]">
          <h2 className="font-display text-[38px] leading-[1.05] tracking-[-.05em] md:text-[52px]">Founded in Nepal.<br /><span className="text-silver/45">Open to the world.</span></h2>
          <div><p className="text-sm leading-7 text-silver/60">Our roots shape our perspective, while the problems we care about are not limited by geography. We are building a company that can work across contexts, listen carefully, and collaborate wherever there is meaningful work to do.</p><p className="mt-5 border-l border-signal/30 pl-4 text-xs leading-6 text-silver/45">NUVREN makes no claims here about registration, offices, team size, or operational footprint beyond what can be verified.</p></div>
        </div>
      </div>
    </section>
    <CtaBand title="Work with a team that starts by listening." />
  </>;
}
