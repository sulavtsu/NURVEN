import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Orbit, Sparkles } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { FeatureGrid } from "@/components/feature-grid";
import { SectionHeading } from "@/components/section-heading";
import { divisions, services, solutions } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <section className="relative min-h-[650px] overflow-hidden border-b rule md:min-h-[730px]">
        <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_46%,rgba(35,59,87,.48),transparent_48%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute right-[-230px] top-[90px] h-[620px] w-[620px] rounded-full border border-silver/[.09] md:right-[-60px] md:top-[40px] md:h-[720px] md:w-[720px]">
          <div className="absolute inset-[8%] rounded-full border border-silver/[.1]" />
          <div className="absolute inset-[18%] rounded-full border border-silver/[.11]" />
          <div className="absolute inset-[30%] rounded-full border border-silver/[.1]" />
          <div className="absolute left-[17%] top-[27%] h-2 w-2 rounded-full bg-silver/70 shadow-[0_0_26px_6px_rgba(199,210,223,.35)]" />
          <div className="absolute right-[20%] top-[63%] h-1.5 w-1.5 rounded-full bg-silver/50" />
        </div>
        <div className="container-shell relative flex min-h-[650px] flex-col justify-center py-20 md:min-h-[730px]">
          <div className="rise-in max-w-[780px]">
            <p className="eyebrow mb-7 flex items-center gap-3"><span className="h-px w-8 bg-silver/50" /> An independent technology company, founded in Nepal</p>
            <h1 className="display-title max-w-4xl">Engineering<br className="hidden sm:block" /> tomorrow.<br /><span className="text-silver/55">Intelligence beyond.</span></h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-silver/65 md:text-lg">We bring software engineering, applied intelligence, and exploratory thinking together to make technology more useful.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/contact" className="button-primary">Start a conversation <ArrowUpRight size={15} /></Link>
              <Link href="/about" className="button-secondary">Discover NUVREN <ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="absolute bottom-8 left-0 right-0 hidden items-center justify-between border-t rule pt-5 text-[10px] uppercase tracking-[.15em] text-silver/45 md:flex">
            <span>Independent by design</span><span className="flex items-center gap-2"><ArrowDown size={13} /> A longer view of technology</span><span>01 — 04 / Our divisions</span>
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-10 py-20 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:py-28">
        <div><p className="eyebrow">01 / An introduction</p><div className="mt-8 inline-flex h-12 w-12 items-center justify-center border border-silver/15"><Orbit size={19} strokeWidth={1.4} /></div></div>
        <div>
          <h2 className="font-display text-3xl leading-tight tracking-[-.045em] md:text-[42px]">A technology company for the questions that matter—and the possibilities still taking shape.</h2>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-silver/60">NUVREN is a Nepal-founded technology company bringing together engineering, digital practice, and early-stage research. We are building our capabilities deliberately: starting with clear problems, creating thoughtful solutions, and staying honest about what is proven and what is still an experiment.</p>
          <Link href="/about" className="mt-7 inline-flex items-center gap-2 text-sm text-pearl">More about us <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="border-y rule bg-[#0d141e] py-20 md:py-28">
        <div className="container-shell">
          <SectionHeading eyebrow="02 / Our divisions" title="Four perspectives. One connected practice." description="Focused teams for the challenges ahead—built to work together when the work calls for it." />
          <div className="mt-11"><FeatureGrid items={divisions} columns={4} /></div>
        </div>
      </section>

      <section className="container-shell py-20 md:py-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="03 / What we do" title="Technology that earns its place." description="From the first useful question to the systems that support it, we bring strategy and delivery into the same conversation." />
          <Link href="/services" className="inline-flex shrink-0 items-center gap-2 pb-1 text-sm text-pearl">Explore services <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-11"><FeatureGrid items={services.slice(0, 3)} columns={3} /></div>
      </section>

      <section className="border-y rule bg-[#0d141e] py-20 md:py-28">
        <div className="container-shell">
          <SectionHeading eyebrow="04 / Where we focus" title="Context changes everything." description="We are interested in applying thoughtful technology to sectors where better systems can make a meaningful difference." />
          <div className="mt-11"><FeatureGrid items={solutions.slice(0, 3)} columns={3} /></div>
        </div>
      </section>

      <section className="container-shell grid gap-12 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div className="relative min-h-[340px] overflow-hidden border border-silver/10 bg-[#0d1622] p-8">
          <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-70" />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(90,119,150,.22),transparent_52%)]" />
          <div className="relative flex h-full min-h-[275px] flex-col justify-between">
            <div className="flex items-center justify-between"><span className="eyebrow">Concept / 001</span><Sparkles size={17} className="text-silver/65" /></div>
            <div className="mx-auto my-9 grid h-36 w-36 place-items-center rounded-full border border-silver/20">
              <div className="grid h-24 w-24 place-items-center rounded-full border border-silver/25"><div className="h-10 w-10 rotate-45 border border-silver/55" /></div>
            </div>
            <p className="font-mono text-[10px] leading-5 text-silver/50">ILLUSTRATIVE SYSTEM STUDY<br />NOT A DEPLOYED PRODUCT OR CLIENT PROJECT</p>
          </div>
        </div>
        <div>
          <p className="eyebrow mb-5">05 / Projects & prototypes</p>
          <h2 className="section-title">Show the work.<br />Respect the truth.</h2>
          <p className="mt-6 text-sm leading-7 text-silver/60">Our public project portfolio is taking shape. Rather than imply client work or deployed products that we cannot verify, we share concept studies and prototypes with their status clearly labeled.</p>
          <Link href="/projects" className="mt-7 inline-flex items-center gap-2 text-sm text-pearl">See project approach <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="border-y rule bg-[#0d141e] py-20 md:py-24">
        <div className="container-shell flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><p className="eyebrow mb-5">06 / Research & innovation</p><h2 className="section-title">Curiosity, with a method.</h2><p className="mt-5 text-sm leading-7 text-silver/60">We are interested in responsible AI, human-centered automation, and the systems that make emerging technology practical. Our research direction is exploratory—not a claim of published results.</p></div>
          <Link href="/research" className="button-secondary w-fit">Our areas of inquiry <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="container-shell grid gap-8 py-20 md:grid-cols-2 md:py-24">
        <Link href="/careers" className="group card-outline flex min-h-56 flex-col justify-between p-7 transition hover:bg-midnight/60">
          <p className="eyebrow">07 / Careers</p><div><h2 className="font-display text-2xl">Build with intention.</h2><p className="mt-3 text-sm text-silver/60">We welcome thoughtful builders at different stages of their journey.</p></div><span className="flex items-center gap-2 text-xs text-silver">Explore opportunities <ArrowUpRight size={14} /></span>
        </Link>
        <Link href="/contact" className="group card-outline flex min-h-56 flex-col justify-between p-7 transition hover:bg-midnight/60">
          <p className="eyebrow">08 / Contact</p><div><h2 className="font-display text-2xl">Good work begins with a question.</h2><p className="mt-3 text-sm text-silver/60">Tell us what you are working through. We will take it from there.</p></div><span className="flex items-center gap-2 text-xs text-silver">Start a conversation <ArrowUpRight size={14} /></span>
        </Link>
      </section>
      <CtaBand />
    </>
  );
}
