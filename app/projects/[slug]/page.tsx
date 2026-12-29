import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { getPublishedPortfolioItem } from "@/lib/content/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const item = await getPublishedPortfolioItem(slug);
  if (!item) notFound();
  return { title: item.title, description: item.summary };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const item = await getPublishedPortfolioItem(slug);
  if (!item) notFound();

  const kindLabel = item.kind === "delivered" ? "Delivered work" : item.kind === "prototype" ? "Prototype" : "Concept study";
  return (
    <>
      <PageHero eyebrow={`Portfolio / ${kindLabel}`} title={item.title} intro={item.summary} />
      <article className="container-shell max-w-5xl py-10 md:py-16">
        <Link href="/projects" className="text-xs text-silver/55 underline underline-offset-4 hover:text-pearl">Back to portfolio</Link>
        {item.image_path && <div className="relative mt-8 aspect-[16/9] overflow-hidden border rule bg-[#101824]"><Image src={item.image_path} alt="" fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" /></div>}
        <p className="mt-8 whitespace-pre-wrap text-sm leading-7 text-silver/70">{item.body}</p>
        <p className="mt-10 border-t rule pt-5 text-xs leading-6 text-silver/45">Status: {kindLabel}. No customer endorsement or outcome is implied beyond the published description.</p>
      </article>
    </>
  );
}
