import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Careers", description: "Share your interests with NUVREN for future roles, internships, or collaboration." };

export default function CareersPage() {
  return <>
    <PageHero eyebrow="Careers" title="Bring your curiosity. Do the work with care." intro="We are building NUVREN deliberately. If you care about thoughtful engineering, practical intelligence, and honest collaboration, tell us what you would like to contribute." />
    <section className="container-shell grid gap-14 py-20 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:py-28">
      <div><p className="eyebrow">A note on opportunities</p><h2 className="mt-5 font-display text-3xl tracking-tight">Open conversations, not invented openings.</h2><p className="mt-5 text-sm leading-7 text-silver/60">We are not listing specific vacancies here. Use the form to express interest in future roles, internships, or collaboration. We will only contact you if there is a relevant next step.</p><p className="mt-5 text-xs leading-6 text-silver/40">Applications and CVs are retained only as described in our privacy policy. CV upload is available after private storage is configured.</p></div>
      <ContactForm career />
    </section>
  </>;
}
