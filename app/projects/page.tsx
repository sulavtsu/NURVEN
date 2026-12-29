import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { getPublishedPortfolioItems } from "@/lib/content/public";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore NUVREN portfolio items with their concept, prototype, or delivered status clearly identified.",
};

export default async function ProjectsPage() {
  const items = await getPublishedPortfolioItems();
  return (
    <>
      <PageHero eyebrow="Portfolio" title="A portfolio should tell the truth." intro="Explore work only when it is ready to share. Concepts, prototypes, and delivered projects are labeled clearly, and case studies require verified evidence and permission." />
      <section className="container-shell py-16 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div><p className="eyebrow">Selected work</p><h2 className="mt-3 font-display text-2xl">Published portfolio</h2></div>
          <Link href="/case-studies" className="inline-flex items-center gap-2 text-xs text-silver/70 hover:text-pearl">Case studies <ArrowUpRight size={14} /></Link>
        </div>
        {items.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item) => (
              <Link key={item.id} href={`/projects/${item.slug}`} className="group overflow-hidden border rule bg-[#0d131d] transition-colors hover:bg-white/2">
                {item.image_path ? (
                  <div className="relative aspect-video overflow-hidden bg-[#101824]">
                    <Image src={item.image_path} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                  </div>
                ) : (
                  <div aria-hidden="true" className="grid aspect-video place-items-center bg-[#101824]"><span className="eyebrow">NUVREN / Work</span></div>
                )}
                <div className="p-6 md:p-8">
                  <p className="eyebrow">{item.kind === "delivered" ? "Delivered work" : item.kind === "prototype" ? "Prototype" : "Concept study"}</p>
                  <h3 className="mt-4 font-display text-2xl tracking-tight">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-silver/60">{item.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-xs text-silver/70 group-hover:text-signal">Read project <ArrowUpRight size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-outline p-8 text-sm leading-6 text-silver/60">No portfolio items are published yet. We will share work when its status and permission are ready to verify.</div>
        )}
      </section>
      <CtaBand title="Interested in building something together?" />
    </>
  );
}
