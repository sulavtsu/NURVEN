import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { getPublishedLabProject } from "@/lib/content/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const project = await getPublishedLabProject(slug);
  if (!project) notFound();
  return { title: project.title, description: project.summary };
}

export default async function LabProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const project = await getPublishedLabProject(slug);
  if (!project) notFound();

  return (
    <>
      <PageHero eyebrow={`NUVREN Labs / ${project.stage}`} title={project.title} intro={project.summary} />
      <article className="container-shell max-w-5xl py-10 md:py-16">
        <Link href="/labs" className="text-xs text-silver/55 underline underline-offset-4 hover:text-pearl">Back to Labs</Link>
        {project.image_path && <div className="relative mt-8 aspect-video overflow-hidden border rule bg-[#101824]"><Image src={project.image_path} alt="" fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" /></div>}
        <p className="mt-8 whitespace-pre-wrap text-sm leading-7 text-silver/70">{project.body}</p>
        <p className="mt-10 border-t rule pt-5 text-xs leading-6 text-silver/45">Stage: {project.stage}. This is exploratory work, not a claim of validated results or a deployed product.</p>
      </article>
    </>
  );
}
