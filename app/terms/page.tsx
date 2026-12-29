import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using the NUVREN website." };

export default function TermsPage() {
  return <>
    <PageHero eyebrow="Legal / Terms" title="A few terms for using this site." intro="These starter terms describe the website only. The operator should have them reviewed and completed for the applicable jurisdiction and actual business entity before launch." />
    <article className="container-shell py-16 md:py-24">
      <div className="grid gap-10 md:grid-cols-[220px_1fr] md:gap-16">
        <p className="eyebrow">Last updated / December 2026</p>
        <div className="border-t rule">
          {[
            ["Website information", "This website provides general information about NUVREN and its intended areas of focus. Unless expressly agreed in a separate written contract, website content is not a service offer, professional advice, or guarantee of availability or results."],
            ["Projects and forward-looking statements", "Concepts and research themes are labeled as exploratory where applicable. They are illustrative only and must not be understood as deployed products, customer engagements, verified results, or commitments."],
            ["Intellectual property and acceptable use", "Unless otherwise indicated, website materials are presented by the site operator. You may view and link to public pages for personal and informational use. Do not misuse the website, interfere with its operation, or submit unlawful or harmful content."],
            ["Third-party services and availability", "Some site functions depend on separately configured providers and may be unavailable. The operator does not guarantee uninterrupted access. External websites are governed by their own terms and policies."],
            ["Limitation and governing terms", "To the extent permitted by applicable law, the website is provided without warranties regarding accuracy, availability, or fitness for a particular purpose. These draft terms do not identify a governing law, venue, or legal entity; those details require operator and legal review."],
            ["Contact and updates", "Use the contact page for website-related questions. The operator may update these terms by posting a revised version with a new update date."],
          ].map(([title, text], index) => <section key={title} className="grid gap-4 border-b rule py-9 md:grid-cols-[240px_1fr]"><div><span className="eyebrow text-signal/55">0{index + 1}</span><h2 className="mt-4 font-display text-xl tracking-tight">{title}</h2></div><p className="max-w-2xl text-sm leading-7 text-silver/65">{text}</p></section>)}
        </div>
      </div>
    </article>
  </>;
}
