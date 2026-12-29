import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { getPublishedCaseStudies } from "@/lib/content/public";

export const metadata: Metadata = {
  title: "Case Studies",
  description: "NUVREN case studies are published only when evidence and permission are verified.",
};

export default async function CaseStudiesPage() {
  const studies = await getPublishedCaseStudies();
  return (
    <>
      <PageHero eyebrow="Case studies" title="Evidence before outcomes." intro="Case studies are published only when the evidence is verifiable and publication permission is confirmed. We do not invent customer results or metrics." />
      <section className="container-shell py-16 md:py-24">
        {studies.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {studies.map((study) => (
              <Link key={study.id} href={`/case-studies/${study.slug}`} className="group border rule p-6 transition-colors hover:bg-white/[0.02] md:p-8">
                <p className="eyebrow">{study.basis === "delivered" ? "Delivered work" : study.basis === "prototype" ? "Prototype" : "Concept study"}</p>
                <h2 className="mt-5 font-display text-2xl tracking-tight">{study.title}</h2>
                <p className="mt-3 text-sm leading-6 text-silver/60">{study.summary}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Read case study <ArrowUpRight size={14} /></span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-outline p-8 text-sm leading-6 text-silver/60">No case studies are published yet. We will add them only after the work, evidence, and permission are verified.</div>
        )}
      </section>
      <CtaBand title="Have a project question?" />
    </>
  );
}
