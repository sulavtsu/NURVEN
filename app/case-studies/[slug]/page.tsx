import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { getPublishedCaseStudy } from "@/lib/content/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const study = await getPublishedCaseStudy(slug);
  if (!study) notFound();
  return { title: study.title, description: study.summary };
}

export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const study = await getPublishedCaseStudy(slug);
  if (!study) notFound();
  const basis = study.basis === "delivered" ? "Delivered work" : study.basis === "prototype" ? "Prototype" : "Concept study";

  return (
    <>
      <PageHero eyebrow={`Case study / ${basis}`} title={study.title} intro={study.summary} />
      <article className="container-shell max-w-5xl space-y-10 py-10 md:py-16">
        <Link href="/case-studies" className="text-xs text-silver/55 underline underline-offset-4 hover:text-pearl">Back to case studies</Link>
        <section><h2 className="eyebrow">Challenge</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-silver/70">{study.challenge}</p></section>
        <section><h2 className="eyebrow">Approach</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-silver/70">{study.approach}</p></section>
        {study.outcome && <section><h2 className="eyebrow">Outcome</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-silver/70">{study.outcome}</p></section>}
        <p className="border-t rule pt-5 text-xs leading-6 text-silver/45">Any outcomes shown are limited to the evidence approved for this publication.</p>
      </article>
    </>
  );
}
