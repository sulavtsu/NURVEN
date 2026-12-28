import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using the NUVREN website." };

export default function TermsPage() {
  return <>
    <PageHero eyebrow="Legal / Terms" title="A few terms for using this site." intro="These starter terms describe the website only. The operator should have them reviewed and completed for the applicable jurisdiction and actual business entity before launch." />
    <article className="container-shell max-w-4xl py-16 md:py-24">
      <p className="eyebrow">Last updated: December 2026</p>
      <div className="mt-10 space-y-10 text-sm leading-7 text-silver/65">
        <section><h2 className="font-display text-xl text-pearl">Website information</h2><p className="mt-3">This website provides general information about NUVREN and its intended areas of focus. Unless expressly agreed in a separate written contract, website content is not a service offer, professional advice, or guarantee of availability or results.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Projects and forward-looking statements</h2><p className="mt-3">Concepts and research themes are labeled as exploratory where applicable. They are illustrative only and must not be understood as deployed products, customer engagements, verified results, or commitments.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Intellectual property and acceptable use</h2><p className="mt-3">Unless otherwise indicated, website materials are presented by the site operator. You may view and link to public pages for personal and informational use. Do not misuse the website, interfere with its operation, or submit unlawful or harmful content.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Third-party services and availability</h2><p className="mt-3">Some site functions depend on separately configured providers and may be unavailable. The operator does not guarantee uninterrupted access. External websites are governed by their own terms and policies.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Limitation and governing terms</h2><p className="mt-3">To the extent permitted by applicable law, the website is provided without warranties regarding accuracy, availability, or fitness for a particular purpose. These draft terms do not identify a governing law, venue, or legal entity; those details require operator and legal review before launch.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Contact and updates</h2><p className="mt-3">Use the contact page for website-related questions. The operator may update these terms by posting a revised version with a new update date.</p></section>
      </div>
    </article>
  </>;
}
