import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { signOut } from "@/app/actions/auth";

export function PortalUnavailable() {
  return (
    <div role="status" className="card-outline p-6 sm:p-8">
      <p className="eyebrow flex items-center gap-2"><ShieldAlert size={14} /> Portal connection</p>
      <h2 className="mt-4 font-display text-2xl">Portal access is temporarily unavailable.</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-silver/65">
        We couldn&apos;t verify your NUVREN account and permissions. No portal data is being shown. Please try again later or contact the site administrator.
      </p>
      <Link href="/contact" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-signal hover:text-pearl">
        Contact NUVREN <ArrowRight size={15} />
      </Link>
    </div>
  );
}

export function PortalSignOut() {
  return (
    <form action={signOut}>
      <button type="submit" className="button-secondary min-h-10 px-4 text-xs">Sign out</button>
    </form>
  );
}

export function PortalHeading({
  eyebrow,
  title,
  intro,
  email,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  email: string | null;
}) {
  return (
    <header className="mb-10 flex flex-col gap-6 border-b rule pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-.055em] md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-silver/65">{intro}</p>
        {email && <p className="mt-4 text-xs text-silver/45">Signed in as <span className="text-silver/75">{email}</span></p>}
      </div>
      <PortalSignOut />
    </header>
  );
}
