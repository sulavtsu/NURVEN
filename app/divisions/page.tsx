import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { divisions } from "@/lib/content";

export const metadata: Metadata = { title: "Our Divisions", description: "Explore NUVREN AI, NUVREN Systems, NUVREN Digital, and NUVREN Labs." };

export default function DivisionsPage() {
  return <>
    <PageHero eyebrow="Our divisions" title="Distinct disciplines. Shared direction." intro="Four areas of focus give us room to go deep—and a way to bring the right capabilities together around a real challenge." />
    <section className="container-shell py-20 md:py-28">
      <div className="border-t rule">
        {divisions.map((division, index) => <article key={division.title} className="grid gap-6 border-b rule py-10 md:grid-cols-[80px_240px_1fr] md:items-start md:py-14">
          <span className="eyebrow text-signal/55">0{index + 1}</span>
          <div><p className="eyebrow">{division.tag}</p><h2 className="mt-4 font-display text-[28px] tracking-tight">{division.title}</h2></div>
          <p className="max-w-xl text-base leading-8 text-silver/60">{division.description}</p>
        </article>)}
      </div>
      <p className="mt-8 max-w-2xl text-xs leading-6 text-silver/45">These divisions describe NUVREN&apos;s intended areas of practice. Availability and delivery scope are discussed case by case.</p>
    </section>
    <CtaBand />
  </>;
}
