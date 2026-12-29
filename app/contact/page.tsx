import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Contact", description: "Contact NUVREN to discuss technology, engineering, research, or collaboration." };

export default function ContactPage() {
  return <>
    <PageHero eyebrow="Contact" title="Let’s start with a good question." intro="Share what you are working on, what is getting in the way, or what you are curious about. We will respond if we can be useful." />
    <section className="container-shell grid gap-14 py-20 md:grid-cols-[.72fr_1.28fr] md:gap-20 md:py-28">
      <aside>
        <p className="eyebrow">A direct conversation</p>
        <h2 className="mt-5 font-display text-[38px] leading-[1.05] tracking-[-.05em]">Clear context helps us start well.</h2>
        <p className="mt-6 text-sm leading-7 text-silver/60">We welcome thoughtful enquiries about services, collaboration, and the questions behind your project. Please avoid sending confidential or sensitive personal information in this form.</p>
        <p className="mt-7 border-l border-signal/25 pl-4 text-xs leading-6 text-silver/45">Your enquiry is saved securely before a team notification is sent. If email delivery is delayed, your reference number confirms the enquiry was received.</p>
      </aside>
      <div className="border-t border-silver/[0.12] pt-8"><ContactForm /></div>
    </section>
  </>;
}
