import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { values } from "@/lib/content";

export const metadata: Metadata = { title: "About NUVREN", description: "Learn about NUVREN's perspective, principles, and Nepal-founded beginnings." };

export default function AboutPage() {
  return <>
    <PageHero eyebrow="About NUVREN" title="A thoughtful start. A horizon without borders." intro="NUVREN is a Nepal-founded technology company with a long view: make useful things, build enduring capability, and explore how intelligence can help people and organizations move forward." />
    <section className="container-shell grid gap-10 py-20 md:grid-cols-[.7fr_1.3fr] md:gap-20 md:py-28">
      <p className="eyebrow">Our perspective</p>
      <div><h2 className="section-title">Technology is a means, not the mission.</h2><p className="mt-6 max-w-2xl text-sm leading-7 text-silver/65">The best technology meets people where they are and helps them get somewhere better. We bring engineering discipline and curiosity to that work—without confusing ambition for achievement. NUVREN is an early-stage company, building its practice and portfolio with care.</p></div>
    </section>
    <section className="border-y rule bg-[#0d141e] py-20 md:py-28"><div className="container-shell"><SectionHeading eyebrow="What guides us" title="Principles for work that lasts." /><div className="mt-12 grid gap-10 md:grid-cols-3">{values.map((value, i) => <article key={value.title} className="border-t rule pt-6"><span className="eyebrow">0{i + 1}</span><h3 className="mt-6 font-display text-xl">{value.title}</h3><p className="mt-4 text-sm leading-7 text-silver/60">{value.text}</p></article>)}</div></div></section>
    <section className="container-shell py-20 md:py-28"><div className="grid gap-10 md:grid-cols-2 md:gap-20"><p className="eyebrow">Our beginnings</p><div><h2 className="font-display text-3xl tracking-tight">Founded in Nepal.<br />Open to the world.</h2><p className="mt-5 text-sm leading-7 text-silver/60">Our roots shape our perspective, while the problems we care about are not limited by geography. We are building a company that can work across contexts, listen carefully, and collaborate wherever there is meaningful work to do.</p><p className="mt-4 text-xs leading-6 text-silver/45">NUVREN is not making claims here about corporate registration, specific offices, team size, or operational footprint.</p></div></div></section>
    <CtaBand title="Work with a team that starts by listening." />
  </>;
}
