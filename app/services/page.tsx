import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { services } from "@/lib/content";

export const metadata: Metadata = { title: "Services", description: "Software engineering, applied AI, digital strategy, and prototyping from NUVREN." };

export default function ServicesPage() {
  return <>
    <PageHero eyebrow="Services" title="From a complex question to a considered next step." intro="A practical set of capabilities across engineering, intelligence, design, and strategy. We shape each engagement around its context—not a one-size-fits-all package." />
    <section className="container-shell py-16 md:py-24">
      <Reveal>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => <article key={service.title} className="capability-card stagger-item group overflow-hidden border border-silver/12 bg-[#0d131d] transition-colors hover:border-signal/35">
            <div className="relative aspect-[1.55] overflow-hidden bg-[#101824]">
              {service.image && <Image src={service.image} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-obsidian/75 via-transparent to-white/2.5" />
              <span className="absolute left-5 top-5 font-mono text-[9px] uppercase tracking-[.18em] text-pearl/65">Service / 0{index + 1}</span>
            </div>
            <div className="p-6 md:p-7">
              <h2 className="font-display text-[22px] tracking-[-.04em] transition-transform group-hover:translate-x-1">{service.title}</h2>
              <p className="mt-3 min-h-12 text-sm leading-6 text-silver/60">{service.description}</p>
            </div>
          </article>)}
        </div>
      </Reveal>
      <p className="mt-8 max-w-3xl text-xs leading-6 text-silver/45">Service availability depends on scope, timing, and fit. These capabilities describe our direction, not a record of past client engagements.</p>
    </section>
    <CtaBand title="Let’s find the right shape for the work." label="Enquire about a service" />
  </>;
}
