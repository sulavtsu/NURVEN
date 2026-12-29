import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/page-hero";
import { getOpenJobOpenings } from "@/lib/content/public";

export const metadata: Metadata = { title: "Careers", description: "Share your interests with NUVREN for future roles, internships, or collaboration." };

export default async function CareersPage() {
  const openings = await getOpenJobOpenings();
  return <>
    <PageHero eyebrow="Careers" title="Bring your curiosity. Do the work with care." intro="We are building NUVREN deliberately. If you care about thoughtful engineering, practical intelligence, and honest collaboration, tell us what you would like to contribute." />
    <section className="container-shell grid gap-14 py-20 md:grid-cols-[.72fr_1.28fr] md:gap-20 md:py-28">
      <aside>
        <p className="eyebrow">A note on opportunities</p>
        <h2 className="mt-5 font-display text-[38px] leading-[1.05] tracking-tighter">{openings.length ? "Roles with room to do meaningful work." : "Open conversations, not invented openings."}</h2>
        <p className="mt-6 text-sm leading-7 text-silver/60">{openings.length ? "These are the roles currently approved for publication. You can apply to one of them or share a general expression of interest." : "There are no approved vacancies listed right now. Use the form to express interest in future roles, internships, or collaboration."} We will only contact you if there is a relevant next step.</p>
        {openings.length > 0 && <div className="mt-8 space-y-4">
          {openings.map((opening) => <article key={opening.id} className="card-outline p-5">
            <h3 className="font-display text-lg">{opening.title}</h3>
            <p className="mt-2 text-xs text-silver/50">{[opening.department, opening.location, opening.employment_type.replaceAll("_", " ")].filter(Boolean).join(" · ")}</p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-silver/65">{opening.description}</p>
            {opening.closes_at && <p className="mt-3 text-xs text-silver/45">Applications close {new Date(opening.closes_at).toLocaleDateString()}.</p>}
          </article>)}
        </div>}
        <p className="mt-5 border-l border-signal/25 pl-4 text-xs leading-6 text-silver/45">CVs are stored privately for HR review. Uploaded files are not automatically malware-scanned and should not be opened before manual security review. See our privacy policy for data handling details.</p>
      </aside>
      <div className="border-t border-silver/12 pt-8"><ContactForm career openings={openings.map(({ id, title }) => ({ id, title }))} /></div>
    </section>
  </>;
}
