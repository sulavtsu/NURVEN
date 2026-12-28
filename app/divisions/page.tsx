import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { FeatureGrid } from "@/components/feature-grid";
import { PageHero } from "@/components/page-hero";
import { divisions } from "@/lib/content";

export const metadata: Metadata = { title: "Our Divisions", description: "Explore NUVREN AI, NUVREN Systems, NUVREN Digital, and NUVREN Labs." };

export default function DivisionsPage() {
  return <><PageHero eyebrow="Our divisions" title="Distinct disciplines. Shared direction." intro="Four areas of focus give us room to go deep—and a way to bring the right capabilities together around a real challenge." /><section className="container-shell py-20 md:py-28"><FeatureGrid items={divisions} columns={2} /><p className="mt-7 max-w-2xl text-xs leading-6 text-silver/45">These divisions describe NUVREN&apos;s intended areas of practice. Availability and delivery scope are discussed case by case.</p></section><CtaBand /></>;
}
