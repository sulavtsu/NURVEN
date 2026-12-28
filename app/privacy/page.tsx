import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Privacy Policy", description: "How NUVREN handles information submitted through this website." };

export default function PrivacyPage() {
  return <>
    <PageHero eyebrow="Legal / Privacy" title="Privacy, in plain language." intro="This draft explains the limited data this website may process. Before launch, the site owner should review it for the actual legal entity, jurisdiction, providers, retention periods, and contact details." />
    <article className="container-shell max-w-4xl py-16 md:py-24">
      <p className="eyebrow">Last updated: December 2026</p>
      <div className="mt-10 space-y-10 text-sm leading-7 text-silver/65">
        <section><h2 className="font-display text-xl text-pearl">Information you provide</h2><p className="mt-3">If you submit an enquiry or expression of career interest, the website processes the name, email address, topic, and message you choose to provide. Career applicants may optionally provide a CV, if private storage has been configured. Do not submit sensitive personal information.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Why it is used</h2><p className="mt-3">Submitted information is used to review and respond to your enquiry or application. It is not sold or used for advertising. This website does not currently include third-party analytics or advertising trackers.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Service providers and storage</h2><p className="mt-3">When configured by the site operator, Resend may process message details to deliver notification email. Supabase Storage may store career files in a private bucket. Configuration is optional; submissions are not reported as successful when required delivery services are unavailable. The operator should replace this section with the providers and regions actually in use.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Retention and your choices</h2><p className="mt-3">The operator should retain enquiries and applications only as long as needed for their stated purpose and applicable obligations, then delete them. To request access, correction, or deletion, contact the website operator using the contact page. A verified privacy contact address should be added before launch.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Security and children</h2><p className="mt-3">The website uses server-side input validation and request limits. No internet transmission or storage method can be guaranteed completely secure. This site is not directed to children and does not knowingly seek personal information from them.</p></section>
        <section><h2 className="font-display text-xl text-pearl">Changes and legal review</h2><p className="mt-3">This is a starter policy, not legal advice. It must be reviewed and completed by the operator for the applicable laws and actual business practices before public launch. Updates will be reflected on this page.</p></section>
      </div>
    </article>
  </>;
}
