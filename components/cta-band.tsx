import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function CtaBand({ title = "Have a meaningful challenge in mind?", body = "Let’s make room for a thoughtful conversation.", href = "/contact", label = "Talk with NUVREN" }: { title?: string; body?: string; href?: string; label?: string }) {
  return (
    <section className="container-shell py-16 md:py-24">
      <div className="interactive-card relative overflow-hidden border border-silver/15 bg-[#101827] px-7 py-10 md:px-14 md:py-14">
        <div aria-hidden="true" className="grid-surface absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="absolute -right-24 -top-40 h-96 w-96 rounded-full border border-signal/10" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">The next step</p>
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">{title}</h2>
            <p className="mt-4 text-sm leading-6 text-silver/60">{body}</p>
          </div>
          <Link href={href} className="button-primary w-fit shrink-0">{label} <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </section>
  );
}
