import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { getPublishedLabProjects } from "@/lib/content/public";

export const metadata: Metadata = {
  title: "NUVREN Labs",
  description: "Explore NUVREN Labs questions, experiments, and prototypes with their status clearly labeled.",
};

export default async function LabsPage() {
  const projects = await getPublishedLabProjects();
  return (
    <>
      <PageHero eyebrow="NUVREN Labs" title="Curiosity, with a method." intro="A space for carefully framed questions, small experiments, and prototypes. We distinguish exploration from validated research and deployed products." />
      <section className="container-shell py-16 md:py-24">
        <div className="mb-8"><p className="eyebrow">Published work</p><h2 className="mt-3 font-display text-2xl">Questions and experiments</h2></div>
        {projects.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((project) => (
              <Link key={project.id} href={`/labs/${project.slug}`} className="group overflow-hidden border rule bg-[#0d131d] transition-colors hover:bg-white/2">
                {project.image_path && <div className="relative aspect-video overflow-hidden bg-[#101824]"><Image src={project.image_path} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" /></div>}
                <div className="p-6 md:p-8">
                  <p className="eyebrow">{project.stage}</p>
                  <h3 className="mt-4 font-display text-2xl tracking-tight">{project.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-silver/60">{project.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Explore work <ArrowUpRight size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-outline p-8 text-sm leading-6 text-silver/60">No Labs projects are published yet. Our public research interests are described on the <Link className="underline underline-offset-4 hover:text-pearl" href="/research">Research page</Link>.</div>
        )}
      </section>
      <CtaBand title="Have a question worth exploring?" label="Start a conversation" />
    </>
  );
}
