import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, Globe2, Orbit } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { divisions, services, solutions } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <section className="relative min-h-170 overflow-hidden border-b rule md:min-h-190">
        <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="hero-atmosphere absolute inset-0" />
        <div className="wide-shell relative grid min-h-170 items-center md:min-h-190 md:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10 max-w-200 py-16 md:py-20">
            <p className="eyebrow hero-entry hero-entry--1 mb-8 flex items-center gap-3"><span className="h-px w-9 bg-signal/80" /> Independent technology company / Nepal</p>
            <h1 className="display-title hero-entry hero-entry--2">Engineering<br />tomorrow.<br /><span className="text-silver/50">Intelligence beyond.</span></h1>
            <p className="hero-entry hero-entry--3 mt-8 max-w-145 text-[16px] leading-8 text-silver/70 md:text-[18px]">Software engineering, applied intelligence, and exploratory systems—designed for organizations moving beyond the expected.</p>
            <div className="hero-entry hero-entry--4 mt-9 flex flex-wrap gap-3">
              <Link href="/contact" className="button-primary">Start a conversation <ArrowUpRight size={15} /></Link>
              <Link href="/about" className="button-secondary">Discover NUVREN <ArrowRight size={15} /></Link>
            </div>
          </div>

          <div aria-label="Abstract visualization of connected intelligent systems" className="hero-visual-enter absolute -right-45 top-1/2 hidden h-142.5 w-142.5 -translate-y-1/2 lg:block">
            <div aria-hidden="true" className="hero-aura absolute inset-[14%] rounded-full" />
            <div className="orbit-slow absolute inset-0 rounded-full border border-silver/11">
              <span className="absolute left-[13%] top-[18%] h-2 w-2 rounded-full bg-signal shadow-[0_0_24px_5px_rgba(184,244,209,.24)]" />
              <span className="pulse-line absolute bottom-[16%] right-[20%] h-1.5 w-1.5 rounded-full bg-signal-blue" />
            </div>
            <div className="absolute inset-[12%] rounded-full border border-silver/12" />
            <div className="absolute inset-[27%] rounded-full border border-silver/[0.14]" />
            <div className="absolute inset-[20%] rounded-full border border-dashed border-signal/12" />
            <div className="float-slow absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 border border-silver/20 bg-obsidian/70 backdrop-blur">
              <div className="absolute inset-7 border border-signal/20" />
              <div className="absolute inset-9.5 grid place-items-center border border-silver/25">
                <Orbit size={28} strokeWidth={1} className="text-signal" />
              </div>
            </div>
            <div className="absolute right-[5%] top-[44%] border-l border-silver/20 px-4 py-2 font-mono text-[9px] leading-5 text-silver/45">
              SYSTEM / ACTIVE<br /><span className="text-signal/80">SIGNAL 04.28</span>
            </div>
          </div>
        </div>
        <div className="wide-shell absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center justify-between border-t border-white/[0.07] pt-5 md:flex">
          <span className="eyebrow text-silver/35!">Independent by design</span>
          <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[.14em] text-silver/45"><ArrowDown size={12} /> Explore NUVREN</span>
          <span className="eyebrow text-silver/35!">01 / 06</span>
        </div>
      </section>

      <section className="container-shell py-20 md:py-32">
        <Reveal>
          <div className="grid gap-10 md:grid-cols-[260px_1fr] md:gap-16">
            <div>
              <p className="eyebrow">01 / Company</p>
              <Globe2 size={18} strokeWidth={1.3} className="mt-8 text-signal/70" />
            </div>
            <div>
              <h2 className="max-w-225 font-display text-[38px] leading-[1.04] tracking-[-.055em] md:text-[62px]">Built in Nepal.<br /><span className="text-silver/45">Designed for what comes next.</span></h2>
              <div className="mt-8 grid gap-7 border-t rule pt-7 md:grid-cols-[1fr_180px]">
                <p className="max-w-2xl text-[15px] leading-7 text-silver/65">NUVREN is an independent technology company bringing engineering discipline and exploratory thinking into the same practice. We create useful software, examine intelligent systems, and build toward a more capable future—without overstating the present.</p>
                <Link href="/about" className="flex items-start justify-between border-l border-silver/15 pl-5 text-sm transition hover:border-signal/50">About NUVREN <ArrowUpRight size={15} /></Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-y rule bg-[#0d131d] py-20 md:py-28">
        <div className="container-shell">
          <Reveal>
            <SectionHeading eyebrow="02 / Capabilities" title="Technology, considered end to end." description="From the first strategic question through implementation and evolution, we connect design, engineering, and applied intelligence." />
          </Reveal>
          <Reveal className="mt-12">
            <div className="grid gap-4 md:grid-cols-3">
              {services.slice(0, 3).map((item, index) => (
                <Link href="/services" key={item.title} className="capability-card stagger-item group overflow-hidden border border-silver/12 bg-obsidian transition-colors hover:border-signal/35">
                  <div className="relative aspect-[1.55] overflow-hidden bg-[#101824]">
                    {item.image && <Image src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                    <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-obsidian/75 via-transparent to-white/2.5" />
                    <span className="absolute left-5 top-5 font-mono text-[9px] uppercase tracking-[.18em] text-pearl/65">Capability / 0{index + 1}</span>
                    <span aria-hidden="true" className="absolute bottom-5 right-5 h-2 w-2 rounded-full bg-signal shadow-[0_0_20px_4px_rgba(184,244,209,.35)]" />
                  </div>
                  <div className="p-6 md:p-7">
                    <h3 className="font-display text-[23px] tracking-[-0.035em]">{item.title}</h3>
                    <p className="mt-3 min-h-12 text-sm leading-6 text-silver/55">{item.description}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Explore capability <ArrowRight size={13} /></span>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-shell py-20 md:py-32">
        <Reveal>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <SectionHeading eyebrow="03 / Divisions" title={<>Four disciplines.<br />One operating principle.</>} description="Focused practices, deliberately connected when a challenge benefits from more than one perspective." />
            <Link href="/divisions" className="button-secondary w-fit">Explore divisions <ArrowRight size={15} /></Link>
          </div>
        </Reveal>
        <Reveal className="mt-12">
          <div className="grid border-t rule md:grid-cols-2">
            {divisions.map((division, index) => (
              <Link href="/divisions" key={division.title} className="group grid min-h-56 grid-cols-[56px_1fr] gap-5 border-b rule py-8 transition md:grid-cols-[72px_1fr] md:px-7 md:hover:bg-white/[0.018]">
                <span className="font-mono text-[10px] text-signal/65">0{index + 1}</span>
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow text-[9px]!">{division.tag}</p>
                      <h3 className="mt-4 font-display text-[25px] tracking-[-.035em]">{division.title}</h3>
                    </div>
                    {division.image && <Image src={division.image} alt="" width={160} height={94} sizes="(max-width: 640px) 96px, 144px" className="mt-1 h-15.5 w-24 shrink-0 border border-silver/10 object-cover sm:h-18.75 sm:w-32 md:h-20.5 md:w-36" />}
                  </div>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-silver/55">{division.description}</p>
                  <ArrowUpRight size={15} className="mt-7 text-silver/45 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-signal" />
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="border-y rule bg-[#0d131d] py-20 md:py-32">
        <div className="container-shell">
          <Reveal>
            <SectionHeading eyebrow="04 / Sectors" title="Context shapes the system." description="We are interested in the sectors where better information, clearer workflows, and responsible intelligence can improve outcomes." />
          </Reveal>
          <Reveal className="mt-12">
            <div className="grid gap-px bg-silver/12 md:grid-cols-3">
              {solutions.slice(0, 3).map((solution, index) => (
                <Link href="/solutions" key={solution.title} className="group min-h-64 bg-[#0d131d] p-7 md:p-8">
                  <span className="font-mono text-[9px] text-silver/35">0{index + 1}</span>
                  {solution.image && <Image src={solution.image} alt="" width={960} height={560} sizes="(max-width: 768px) 100vw, 33vw" className="mt-6 aspect-video w-full border border-silver/12 object-cover" />}
                  <h3 className="mt-6 font-display text-xl tracking-tight">{solution.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-silver/55">{solution.description}</p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-shell grid gap-10 py-20 md:grid-cols-[1fr_1fr] md:gap-16 md:py-32">
        <Reveal>
          <div className="relative min-h-107.5 overflow-hidden border border-silver/12 bg-[#101824]">
            <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-80" />
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-70 w-70 -translate-x-1/2 -translate-y-1/2 rounded-full border border-silver/13" />
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-45 w-45 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-signal/25" />
            <div className="absolute left-7 top-7 eyebrow">Concept study / 001</div>
            <div className="absolute bottom-7 left-7 font-mono text-[9px] leading-5 text-silver/45">ILLUSTRATIVE SYSTEM<br />NOT A DEPLOYED PRODUCT</div>
          </div>
        </Reveal>
        <Reveal>
          <div className="flex min-h-107.5 flex-col justify-center">
            <p className="eyebrow">05 / Work & research</p>
            <h2 className="mt-6 section-title">Show the work.<br /><span className="text-silver/45">Respect the truth.</span></h2>
            <p className="mt-6 max-w-xl text-sm leading-7 text-silver/60">Our portfolio is taking shape. We publish concept studies and prototypes only with clear status labels—rather than presenting unverified results as client work or deployed products.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="button-secondary">View work <ArrowRight size={15} /></Link>
              <Link href="/research" className="inline-flex min-h-12.5 items-center gap-2 px-2 text-xs text-silver/70">Research direction <ArrowUpRight size={14} /></Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-t rule">
        <div className="container-shell grid md:grid-cols-2">
          <Link href="/careers" className="group border-b border-silver/12 py-14 md:border-b-0 md:border-r md:py-20 md:pr-16">
            <p className="eyebrow">06 / Careers</p>
            <h2 className="mt-5 font-display text-[38px] tracking-tighter md:text-5xl">Build with intention.</h2>
            <p className="mt-4 text-sm text-silver/55">Join the conversation about thoughtful work.</p>
            <span className="mt-8 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Explore opportunities <ArrowUpRight size={14} /></span>
          </Link>
          <Link href="/contact" className="group py-14 md:py-20 md:pl-16">
            <p className="eyebrow">07 / Contact</p>
            <h2 className="mt-5 font-display text-[38px] tracking-tighter md:text-5xl">Start with a question.</h2>
            <p className="mt-4 text-sm text-silver/55">Tell us what you are working through.</p>
            <span className="mt-8 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Begin a conversation <ArrowUpRight size={14} /></span>
          </Link>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
