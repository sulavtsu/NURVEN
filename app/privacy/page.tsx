import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Privacy Policy", description: "How NUVREN handles information submitted through this website." };

export default function PrivacyPage() {
  return <>
    <PageHero eyebrow="Legal / Privacy" title="Privacy, in plain language." intro="This draft explains the limited data this website may process. Before launch, the site owner should review it for the actual legal entity, jurisdiction, providers, retention periods, and contact details." />
    <article className="container-shell py-16 md:py-24">
      <div className="grid gap-10 md:grid-cols-[220px_1fr] md:gap-16">
        <p className="eyebrow">Last updated / December 2026</p>
        <div className="border-t rule">
          {[
            ["Information you provide", "If you submit an enquiry, the website processes your name, email address, optional organization, topic, and message. Career applicants may optionally provide a CV, if private storage has been configured. Do not submit sensitive personal information."],
            ["Account information", "If you create an account, Supabase Auth processes your email address, password credentials, and session information to provide sign-up, email verification, password recovery, and sign-in. Google may process sign-in information if Google sign-in is enabled. NUVREN does not receive or store your plaintext password."],
            ["Why it is used", "Submitted information is used to review and respond to your enquiry or application. Enquiries are stored in the NUVREN business system and can be accessed by authorized staff for follow-up. Messages sent to the website's AI support chat are processed to generate replies. The app does not intentionally save chat history. Do not share sensitive personal information in the chat. Information is not sold or used for advertising. This website does not currently include third-party analytics or advertising trackers."],
            ["Service providers and storage", "Supabase stores enquiry records and processes account credentials and authentication sessions. OpenAI processes AI support chat messages to generate replies under its own privacy terms. When configured by the site operator, Resend may process enquiry details to deliver notification email. Supabase Storage may store career files in a private bucket. An email delivery delay does not discard an enquiry already saved in the business system."],
            ["Retention and your choices", "The current provisional retention period for enquiries is 12 months from submission, after which they should be deleted unless a lawful business need requires otherwise. This period requires legal review before public launch. Application and CV retention periods must also be set by the operator. To request access, correction, or deletion, use the contact page."],
            ["Security and children", "The website uses server-side input validation and request limits. No internet transmission or storage method can be guaranteed completely secure. This site is not directed to children and does not knowingly seek personal information from them."],
            ["Changes and legal review", "This is a starter policy, not legal advice. It must be reviewed and completed by the operator for the applicable laws and actual business practices before public launch."],
          ].map(([title, text], index) => <section key={title} className="grid gap-4 border-b rule py-9 md:grid-cols-[240px_1fr]"><div><span className="eyebrow text-signal/55">0{index + 1}</span><h2 className="mt-4 font-display text-xl tracking-tight">{title}</h2></div><p className="max-w-2xl text-sm leading-7 text-silver/65">{text}</p></section>)}
        </div>
      </div>
    </article>
  </>;
}
